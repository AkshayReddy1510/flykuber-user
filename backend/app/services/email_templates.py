def registration_otp(full_name: str, otp: str, expires_minutes: int) -> tuple[str, str, str]:
    subject = "Your Fly Kuber verification code"
    text = (
        f"Hello {full_name},\n\n"
        f"Your verification code is: {otp}\n\n"
        f"This code expires in {expires_minutes} minutes.\n"
        "If you did not request this, you can ignore this email.\n\n"
        "— Fly Kuber"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>Hello {full_name},</p>
    <p>Your Fly Kuber verification code is:</p>
    <p style="font-size: 28px; letter-spacing: 6px; font-weight: bold;">{otp}</p>
    <p>This code expires in {expires_minutes} minutes.</p>
    <p style="color: #666;">If you did not request this, you can ignore this email.</p>
    <p>— Fly Kuber</p>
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
        f"Phone: {phone_display}\n"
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
        f"Passenger details:\n{passengers_text}\n"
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
        f"Message:\n{message}\n"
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
    contact_line = (
        f" or contact {contact_email}" if contact_email else ""
    )
    contact_html = (
        f" or contact {contact_email}" if contact_email else ""
    )
    text = (
        f"Hello {full_name},\n\n"
        f"We were unable to confirm booking {booking_id}. "
        "The booking has been cancelled.\n\n"
        "If you still wish to travel with us, please submit a new booking request"
        f"{contact_line}.\n\n"
        "— Fly Kuber"
    )
    html = f"""\
<html>
  <body style="font-family: Georgia, serif; color: #1a1a1a; line-height: 1.5;">
    <p>Hello {full_name},</p>
    <p>We were unable to confirm booking <strong>{booking_id}</strong>. The booking has been cancelled.</p>
    <p>If you still wish to travel with us, please submit a new booking request{contact_html}.</p>
    <p>— Fly Kuber</p>
  </body>
</html>
"""
    return subject, html, text
