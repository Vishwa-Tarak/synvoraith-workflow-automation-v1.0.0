
import os
import resend
from resend import Emails

resend.api_key = os.environ.get("RESEND_API_KEY")

def gmail_send_email(to, html):
    if not resend.api_key:
        raise ValueError("RESEND_API_KEY environment variable is missing")

    params = {
        "from": "Acme <onboarding@resend.dev>",
        "to": [to],
        "subject": "hello world",
        "html": html
    }

    response = Emails.send(params)
    print(f"Response: {response}")
    return response
