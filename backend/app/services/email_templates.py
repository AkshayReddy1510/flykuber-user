from html import escape

_LOGIN_URL = "https://flykuber.com/login"
_SUPPORT_PHONE = "+91 96115 55588"
_SUPPORT_HOURS = "10 AM – 6 PM IST"
_DEFAULT_CONTACT = "info@flykuber.com"
_OFFICE_ADDRESS = (
    "KA - Koramangala - 38, 1ST FLOOR, ASHWINI LAYOUT, 2ND MAIN, "
    "EGIPURA, BANGALORE, KARNATAKA, 560047"
)


def _customer_footer_text(contact_email: str = "") -> str:
    contact = contact_email or _DEFAULT_CONTACT
    return (
        "Regards,\n"
        "Fly Kuber\n\n"
        f"For further assistance, write to {contact} or call {_SUPPORT_PHONE} ({_SUPPORT_HOURS}).\n\n"
        f"Login: {_LOGIN_URL}\n\n"
        f"Address: {_OFFICE_ADDRESS}\n\n"
        "This is an auto-generated email. Please do not reply."
    )


def _customer_footer_html(contact_email: str = "") -> str:
    contact = escape(contact_email or _DEFAULT_CONTACT)
    return (
        "<p>Regards,<br/>Fly Kuber</p>"
        f"<p>For further assistance, write to {contact} or call {_SUPPORT_PHONE} ({_SUPPORT_HOURS}).</p>"
        f'<p>Login: <a href="{_LOGIN_URL}">{_LOGIN_URL}</a></p>'
        f'<p style="color: #666; font-size: 12px;">Address: {escape(_OFFICE_ADDRESS)}</p>'
        '<p style="color: #666; font-size: 12px;">This is an auto-generated email. Please do not reply.</p>'
    )


def _internal_footer_text() -> str:
    return (
        "Regards,\n"
        "Fly Kuber\n\n"
        "This is an auto-generated email. Please do not reply."
    )


def _internal_footer_html() -> str:
    return (
        "<p>Regards,<br/>Fly Kuber</p>"
        '<p style="color: #666; font-size: 12px;">This is an auto-generated email. Please do not reply.</p>'
    )


def registration_otp(full_name: str, otp: str, expires_minutes: int) -> tuple[str, str, str]:
    subject = "Your Fly Kuber sign-up code"
    safe_name = escape(full_name)
    text = (
        f"Hello {full_name},\n\n"
        f"Your Fly Kuber sign-up code is: {otp}\n\n"
        f"This code expires in {expires_minutes} minutes.\n"
        "Fly Kuber does not ask for your password by email.\n"
        "If you did not request this, you can ignore this email.\n\n"
        f"{_customer_footer_text()}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>Hello {safe_name},</p>
    <p>Your Fly Kuber sign-up code is:</p>
    <p style="font-size: 28px; letter-spacing: 6px; font-weight: bold;">{escape(otp)}</p>
    <p>This code expires in {expires_minutes} minutes.</p>
    <p>Fly Kuber does not ask for your password by email.</p>
    <p style="color: #666;">If you did not request this, you can ignore this email.</p>
    {_customer_footer_html()}
  </body>
</html>
"""
    return subject, html, text


def new_customer_id_to_sales(
    customer_id: str,
    name: str,
    email: str,
    phone: str | None,
) -> tuple[str, str, str]:
    subject = f"New Customer ID: {customer_id}"
    phone_display = phone or "—"
    text = (
        f"A new customer registered on the portal.\n\n"
        f"Customer ID: {customer_id}\n"
        f"Name: {name}\n"
        f"Email: {email}\n"
        f"Phone: {phone_display}\n\n"
        f"{_internal_footer_text()}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>A new customer registered on the portal.</p>
    <ul>
      <li><strong>Customer ID:</strong> {customer_id}</li>
      <li><strong>Name:</strong> {name}</li>
      <li><strong>Email:</strong> {email}</li>
      <li><strong>Phone:</strong> {phone_display}</li>
    </ul>
    {_internal_footer_html()}
  </body>
</html>
"""
    return subject, html, text


def new_booking_to_sales(
    booking_id: str,
    customer_id: str,
    customer_name: str,
    customer_email: str,
    package_name: str,
    travel_date: str,
    passengers: int,
    amount: int,
    lead_traveler_name: str | None = None,
    mobile_no: str | None = None,
    passenger_lines: list[str] | None = None,
) -> tuple[str, str, str]:
    subject = f"New Booking ID: {booking_id}"
    lead_display = lead_traveler_name or "—"
    mobile_display = mobile_no or "—"
    lines = passenger_lines or []
    passengers_text = "\n".join(f"  - {line}" for line in lines) if lines else "  - —"
    passengers_html = "".join(f"<li>{line}</li>" for line in lines) if lines else "<li>—</li>"
    text = (
        f"A new booking request was submitted.\n\n"
        f"Booking ID: {booking_id}\n"
        f"Customer ID: {customer_id}\n"
        f"Customer: {customer_name} ({customer_email})\n"
        f"Package: {package_name}\n"
        f"Travel date: {travel_date}\n"
        f"Lead traveler: {lead_display}\n"
        f"Mobile: {mobile_display}\n"
        f"Passengers: {passengers}\n"
        f"Amount: ₹{amount}\n\n"
        f"Passenger details:\n{passengers_text}\n\n"
        f"{_internal_footer_text()}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>A new booking request was submitted.</p>
    <ul>
      <li><strong>Booking ID:</strong> {booking_id}</li>
      <li><strong>Customer ID:</strong> {customer_id}</li>
      <li><strong>Customer:</strong> {customer_name} ({customer_email})</li>
      <li><strong>Package:</strong> {package_name}</li>
      <li><strong>Travel date:</strong> {travel_date}</li>
      <li><strong>Lead traveler:</strong> {lead_display}</li>
      <li><strong>Mobile:</strong> {mobile_display}</li>
      <li><strong>Passengers:</strong> {passengers}</li>
      <li><strong>Amount:</strong> ₹{amount}</li>
    </ul>
    <p><strong>Passenger details:</strong></p>
    <ul>{passengers_html}</ul>
    {_internal_footer_html()}
  </body>
</html>
"""
    return subject, html, text


def contact_enquiry_to_info(
    full_name: str,
    email: str,
    phone: str | None,
    customer_id: str | None,
    message: str,
) -> tuple[str, str, str]:
    subject = f"Website enquiry from {full_name}"
    phone_display = phone or "—"
    customer_display = customer_id or "—"
    text = (
        f"New contact form submission.\n\n"
        f"Name: {full_name}\n"
        f"Email: {email}\n"
        f"Phone: {phone_display}\n"
        f"Customer ID: {customer_display}\n\n"
        f"Message:\n{message}\n\n"
        f"{_internal_footer_text()}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>New contact form submission.</p>
    <ul>
      <li><strong>Name:</strong> {full_name}</li>
      <li><strong>Email:</strong> {email}</li>
      <li><strong>Phone:</strong> {phone_display}</li>
      <li><strong>Customer ID:</strong> {customer_display}</li>
    </ul>
    <p><strong>Message:</strong></p>
    <p>{message}</p>
    {_internal_footer_html()}
  </body>
</html>
"""
    return subject, html, text


def booking_received_to_customer(
    full_name: str,
    booking_id: str,
    package_name: str,
    travel_date: str,
    amount: int,
    contact_email: str = "",
) -> tuple[str, str, str]:
    subject = f"Booking request received: {booking_id}"
    text = (
        f"Hello {full_name},\n\n"
        f"We have received your booking request {booking_id}.\n\n"
        f"Package: {package_name}\n"
        f"Travel date: {travel_date}\n"
        f"Amount: ₹{amount}\n\n"
        "Our team will review the request and send bank details for a 25% advance payment.\n"
        "The remaining 75% must be paid at least 15 days before departure.\n"
        "You can track status in the Fly Kuber portal.\n\n"
        f"{_customer_footer_text(contact_email)}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>Hello {full_name},</p>
    <p>We have received your booking request <strong>{booking_id}</strong>.</p>
    <ul>
      <li><strong>Package:</strong> {package_name}</li>
      <li><strong>Travel date:</strong> {travel_date}</li>
      <li><strong>Amount:</strong> ₹{amount}</li>
    </ul>
    <p>Our team will review the request and send bank details for a 25% advance payment.</p>
    <p>The remaining 75% must be paid at least 15 days before departure.</p>
    <p>You can track status in the Fly Kuber portal.</p>
    {_customer_footer_html(contact_email)}
  </body>
</html>
"""
    return subject, html, text


def transaction_id_to_admin(
    booking_id: str,
    customer_name: str,
    customer_email: str,
    transaction_id: str,
    amount: int,
    deposit_amount: int | None,
) -> tuple[str, str, str]:
    subject = f"Payment UTR submitted for booking {booking_id}"
    deposit_display = deposit_amount if deposit_amount is not None else amount
    text = (
        f"A customer submitted a payment transaction ID.\n\n"
        f"Booking ID: {booking_id}\n"
        f"Customer: {customer_name} ({customer_email})\n"
        f"Transaction ID: {transaction_id}\n"
        f"Package amount: ₹{amount}\n"
        f"Advance due (25%): ₹{deposit_display}\n\n"
        "Review the booking in the admin console and approve if payment is verified.\n\n"
        f"{_internal_footer_text()}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>A customer submitted a payment transaction ID.</p>
    <ul>
      <li><strong>Booking ID:</strong> {booking_id}</li>
      <li><strong>Customer:</strong> {customer_name} ({customer_email})</li>
      <li><strong>Transaction ID:</strong> {transaction_id}</li>
      <li><strong>Package amount:</strong> ₹{amount}</li>
      <li><strong>Advance due (25%):</strong> ₹{deposit_display}</li>
    </ul>
    <p>Review the booking in the admin console and approve if payment is verified.</p>
    {_internal_footer_html()}
  </body>
</html>
"""
    return subject, html, text


def booking_cancelled_to_customer(
    full_name: str,
    booking_id: str,
    contact_email: str = "",
) -> tuple[str, str, str]:
    subject = f"Booking {booking_id} could not be confirmed"
    text = (
        f"Hello {full_name},\n\n"
        f"We were unable to confirm booking {booking_id}. "
        "The booking has been cancelled.\n\n"
        "If you still wish to travel with us, please submit a new booking request "
        "from the Fly Kuber portal.\n\n"
        f"{_customer_footer_text(contact_email)}"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>Hello {full_name},</p>
    <p>We were unable to confirm booking <strong>{booking_id}</strong>. The booking has been cancelled.</p>
    <p>If you still wish to travel with us, please submit a new booking request from the Fly Kuber portal.</p>
    {_customer_footer_html(contact_email)}
  </body>
</html>
"""
    return subject, html, text
