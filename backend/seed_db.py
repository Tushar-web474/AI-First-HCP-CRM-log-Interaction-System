from app.database import SessionLocal
from app.models import HCP

db = SessionLocal()
# Adding a test doctor
test_hcp = HCP(name="Dr. Sharma", specialty="Oncology", email="sharma@hospital.com")
db.add(test_hcp)
db.commit()
db.close()
print("Dr. Sharma added to database! 🩺")