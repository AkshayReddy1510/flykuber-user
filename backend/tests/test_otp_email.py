import unittest
from unittest.mock import AsyncMock, patch

from app.services.email import send_email
from app.services.email_templates import registration_otp


class TestRegistrationOtpTemplate(unittest.TestCase):
    def test_subject_and_trust_copy(self):
        subject, html, text = registration_otp("Jane Doe", "482913", 10)
        self.assertEqual(subject, "Your Fly Kuber sign-up code")
        self.assertIn("https://flykuber.com", text)
        self.assertIn("https://flykuber.com", html)
        self.assertIn("Fly Kuber does not ask for your password by email.", text)
        self.assertIn("Fly Kuber does not ask for your password by email.", html)
        self.assertIn("482913", text)
        self.assertIn("482913", html)

    def test_html_escapes_full_name(self):
        _, html, text = registration_otp("Jane <script>Doe", "482913", 10)
        self.assertIn("Jane <script>Doe", text)
        self.assertIn("Jane &lt;script&gt;Doe", html)
        self.assertNotIn("<script>Doe", html)


class TestSendEmailHeaders(unittest.IsolatedAsyncioTestCase):
    async def test_sets_date_message_id_and_reply_to(self):
        mock_send = AsyncMock()
        with (
            patch("app.services.email.aiosmtplib.send", mock_send),
            patch("app.services.email.settings") as mock_settings,
        ):
            mock_settings.smtp_configured = True
            mock_settings.dev_expose_otp = False
            mock_settings.smtp_from_name = "Fly Kuber"
            mock_settings.smtp_from_email = "info@flykuber.com"
            mock_settings.smtp_host = "smtp.gmail.com"
            mock_settings.smtp_port = 587
            mock_settings.smtp_username = "info@flykuber.com"
            mock_settings.smtp_password = "unused"
            mock_settings.smtp_use_tls = True

            await send_email(
                "tester@example.com",
                "Your Fly Kuber sign-up code",
                "<p>code</p>",
                "code",
            )

        mock_send.assert_awaited_once()
        message = mock_send.await_args.args[0]
        self.assertTrue(message["Date"])
        self.assertTrue(str(message["Message-ID"]).endswith("@flykuber.com>"))
        self.assertEqual(message["Reply-To"], "info@flykuber.com")
        self.assertEqual(message["From"], "Fly Kuber <info@flykuber.com>")
        self.assertEqual(message["To"], "tester@example.com")
        self.assertEqual(message["Subject"], "Your Fly Kuber sign-up code")


if __name__ == "__main__":
    unittest.main()
