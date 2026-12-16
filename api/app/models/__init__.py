from app.models.base import db, migrate
from app.models.catalogue import Category, Product
from app.models.customer import Customer
from app.models.enquiry import Enquiry, EnquiryFile
from app.models.staff import Staff

__all__ = ["db", "migrate", "Category", "Product", "Customer", "Enquiry", "EnquiryFile", "Staff"]
