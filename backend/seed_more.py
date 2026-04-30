from app.database import SessionLocal
from app.models import HCP

def seed_data():
    db = SessionLocal()
    
    # Diverse doctors for testing
    doctors = [
        HCP(name="Dr. Anjali Gupta", specialty="Cardiology", email="anjali.g@heartcare.com"),
        HCP(name="Dr. Michael Chen", specialty="Neurology", email="m.chen@neuro.org"),
        HCP(name="Dr. Sarah Jenkins", specialty="Pediatrics", email="s.jenkins@kidshealth.com"),
        HCP(name="Dr. Deepak", specialty="General Medicine", email="deepak@clinic.com")
    ]

    print("Seeding diverse HCP data...")
    for doc in doctors:
        # Check if exists to avoid duplicates
        exists = db.query(HCP).filter(HCP.email == doc.email).first()
        if not exists:
            db.add(doc)
            print(f"Added: {doc.name}")
        else:
            print(f"Skipped (Already exists): {doc.name}")

    db.commit()
    db.close()
    print("Seeding complete! 🩺✨")

if __name__ == "__main__":
    seed_data()