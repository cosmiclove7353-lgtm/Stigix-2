"""Checks on incoming data. Messages match the ones the website shows beside each field."""
import re

from pydantic import BaseModel, ConfigDict, Field

EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


class EnquiryIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")
    kind: str = Field("Website enquiry", max_length=40)
    name: str = Field("", max_length=200)
    email: str = Field("", max_length=200)
    phone: str = Field("", max_length=40)
    team: str = Field("", max_length=200)
    message: str = Field("", max_length=4000)
    summary: str = Field("", max_length=20000)

    def problems(self) -> dict[str, str]:
        found = {}
        if len(self.name) < 2:
            found["name"] = "Enter your name."
        if not EMAIL.match(self.email):
            found["email"] = "Enter an email address like name@club.com."
        if self.phone and len(re.sub(r"\D", "", self.phone)) < 7:
            found["phone"] = "Enter a full phone number, or leave this empty."
        if not self.message and not self.summary:
            found["message"] = "Tell us what you need."
        return found
