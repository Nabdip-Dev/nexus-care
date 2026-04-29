const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const DoctorProfile = require('./models/DoctorProfile');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');
const Report = require('./models/Report');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await DoctorProfile.deleteMany({});
    await Appointment.deleteMany({});
    await Prescription.deleteMany({});
    await Report.deleteMany({});
    
    console.log('🗑️ Cleared existing data');

    // Create Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@nexuscare.com',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true,
      phone: '+1 (555) 000-0001',
      profileImage: 'https://ui-avatars.com/api/?name=Admin&background=0D9488&color=fff'
    });
    console.log('✅ Admin created');

    // Create Doctors with complete profiles
    const doctorData = [
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@nexuscare.com',
        password: 'Doctor@123',
        specialization: 'Cardiology',
        experience: 12,
        consultationFee: 150,
        qualifications: [
          { degree: 'MD - Cardiology', institution: 'Harvard Medical School', year: 2012 },
          { degree: 'MBBS', institution: 'Johns Hopkins University', year: 2008 }
        ],
        bio: 'Board-certified cardiologist with expertise in interventional cardiology and heart failure management. Committed to providing compassionate, evidence-based care.',
        clinicAddress: '123 Heart Care Center, Medical District, NY 10001',
        languages: ['English', 'Spanish'],
        rating: 4.9,
        totalPatients: 1250
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@nexuscare.com',
        password: 'Doctor@123',
        specialization: 'Neurology',
        experience: 8,
        consultationFee: 180,
        qualifications: [
          { degree: 'MD - Neurology', institution: 'Stanford University', year: 2016 },
          { degree: 'MBBS', institution: 'UCLA', year: 2012 }
        ],
        bio: 'Specialized in treating neurological disorders including epilepsy, multiple sclerosis, and Parkinson\'s disease. Published researcher in neuroimaging.',
        clinicAddress: '456 Brain Health Clinic, Westside, CA 90210',
        languages: ['English', 'Mandarin'],
        rating: 4.8,
        totalPatients: 890
      },
      {
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@nexuscare.com',
        password: 'Doctor@123',
        specialization: 'Pediatrics',
        experience: 10,
        consultationFee: 120,
        qualifications: [
          { degree: 'MD - Pediatrics', institution: 'Mayo Clinic', year: 2014 },
          { degree: 'MBBS', institution: 'University of Texas', year: 2010 }
        ],
        bio: 'Dedicated pediatrician providing comprehensive care for children from birth to adolescence. Focus on preventive care and developmental milestones.',
        clinicAddress: '789 Children\'s Hospital, Eastside, TX 73301',
        languages: ['English', 'Spanish'],
        rating: 4.95,
        totalPatients: 2100
      },
      {
        name: 'Dr. James Wilson',
        email: 'james.wilson@nexuscare.com',
        password: 'Doctor@123',
        specialization: 'Orthopedics',
        experience: 15,
        consultationFee: 200,
        qualifications: [
          { degree: 'MD - Orthopedics', institution: 'Yale University', year: 2009 },
          { degree: 'MBBS', institution: 'Columbia University', year: 2005 }
        ],
        bio: 'Orthopedic surgeon specializing in sports medicine and joint replacement. Team physician for local sports teams.',
        clinicAddress: '321 Bone & Joint Center, Sports Complex, IL 60601',
        languages: ['English'],
        rating: 4.85,
        totalPatients: 1800
      },
      {
        name: 'Dr. Lisa Patel',
        email: 'lisa.patel@nexuscare.com',
        password: 'Doctor@123',
        specialization: 'Dermatology',
        experience: 7,
        consultationFee: 140,
        qualifications: [
          { degree: 'MD - Dermatology', institution: 'University of Pennsylvania', year: 2017 },
          { degree: 'MBBS', institution: 'Boston University', year: 2013 }
        ],
        bio: 'Expert in medical and cosmetic dermatology. Special interests in skin cancer detection and laser treatments.',
        clinicAddress: '555 Skin Wellness Center, Uptown, MA 02101',
        languages: ['English', 'Hindi'],
        rating: 4.9,
        totalPatients: 950
      }
    ];

    const doctors = [];
    for (const doc of doctorData) {
      const { specialization, experience, consultationFee, qualifications, bio, clinicAddress, languages, rating, totalPatients, ...userData } = doc;
      const user = await User.create(userData);
      
      const doctorProfile = await DoctorProfile.create({
        userId: user._id,
        specialization,
        experience,
        consultationFee,
        qualifications,
        isApproved: true,
        bio,
        clinicAddress,
        languages,
        rating,
        totalPatients,
        availableSlots: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
          { day: 'Friday', startTime: '09:00', endTime: '16:00', slotDuration: 30 }
        ]
      });
      
      doctors.push({ user, profile: doctorProfile });
      console.log(`✅ Doctor ${doc.name} created`);
    }

    // Create Patients
    const patientData = [
      {
        name: 'John Doe',
        email: 'patient@nexuscare.com',
        password: 'Patient@123',
        role: 'patient',
        isVerified: true,
        phone: '+1 (555) 000-1001',
        dateOfBirth: '1985-06-15',
        bloodGroup: 'O+',
        address: '123 Main Street, Apt 4B, New York, NY 10001',
        emergencyContact: '+1 (555) 000-9999'
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        password: 'Patient@123',
        role: 'patient',
        isVerified: true,
        phone: '+1 (555) 000-1002',
        dateOfBirth: '1990-03-22',
        bloodGroup: 'A+',
        address: '456 Oak Avenue, Chicago, IL 60601',
        emergencyContact: '+1 (555) 000-9998'
      },
      {
        name: 'Robert Brown',
        email: 'robert.brown@example.com',
        password: 'Patient@123',
        role: 'patient',
        isVerified: true,
        phone: '+1 (555) 000-1003',
        dateOfBirth: '1978-11-30',
        bloodGroup: 'B+',
        address: '789 Pine Road, Los Angeles, CA 90001',
        emergencyContact: '+1 (555) 000-9997'
      },
      {
        name: 'Maria Garcia',
        email: 'maria.garcia@example.com',
        password: 'Patient@123',
        role: 'patient',
        isVerified: true,
        phone: '+1 (555) 000-1004',
        dateOfBirth: '1995-08-12',
        bloodGroup: 'AB+',
        address: '321 Elm Street, Miami, FL 33101',
        emergencyContact: '+1 (555) 000-9996'
      }
    ];

    const patients = [];
    for (const patient of patientData) {
      const user = await User.create(patient);
      patients.push(user);
      console.log(`✅ Patient ${patient.name} created`);
    }

    // Create Receptionist
    await User.create({
      name: 'Sarah Wilson',
      email: 'receptionist@nexuscare.com',
      password: 'Reception@123',
      role: 'receptionist',
      isVerified: true,
      phone: '+1 (555) 000-2001',
      profileImage: 'https://ui-avatars.com/api/?name=Receptionist&background=0D9488&color=fff'
    });
    console.log('✅ Receptionist created');

    // Create Appointments
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const appointmentData = [
      {
        patientId: patients[0]._id,
        doctorId: doctors[0].user._id,
        date: today,
        timeSlot: { start: '10:00', end: '10:30' },
        type: 'in-person',
        symptoms: 'Chest pain and shortness of breath',
        status: 'confirmed',
        queueNumber: 1
      },
      {
        patientId: patients[1]._id,
        doctorId: doctors[1].user._id,
        date: today,
        timeSlot: { start: '11:30', end: '12:00' },
        type: 'video',
        symptoms: 'Severe headaches and blurred vision',
        status: 'confirmed',
        queueNumber: 2
      },
      {
        patientId: patients[2]._id,
        doctorId: doctors[2].user._id,
        date: tomorrow,
        timeSlot: { start: '14:00', end: '14:30' },
        type: 'in-person',
        symptoms: 'Persistent cough and fever',
        status: 'confirmed',
        queueNumber: 1
      },
      {
        patientId: patients[3]._id,
        doctorId: doctors[3].user._id,
        date: tomorrow,
        timeSlot: { start: '15:30', end: '16:00' },
        type: 'in-person',
        symptoms: 'Knee pain after sports injury',
        status: 'pending',
        queueNumber: 2
      },
      {
        patientId: patients[0]._id,
        doctorId: doctors[4].user._id,
        date: nextWeek,
        timeSlot: { start: '11:00', end: '11:30' },
        type: 'video',
        symptoms: 'Skin rash and itching',
        status: 'confirmed',
        queueNumber: 1
      }
    ];

    const appointments = [];
    for (const apt of appointmentData) {
      const appointment = await Appointment.create(apt);
      appointments.push(appointment);
      console.log(`✅ Appointment created for ${apt.date.toDateString()}`);
    }

    // Create Prescriptions
    const prescriptionData = [
      {
        patientId: patients[0]._id,
        doctorId: doctors[0].user._id,
        appointmentId: appointments[0]._id,
        diagnosis: 'Hypertension, possible Angina',
        medicines: [
          { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take in the morning with food' },
          { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take with plenty of water' }
        ],
        notes: 'Follow up in 2 weeks. Monitor blood pressure daily.',
        followUpDate: new Date(today.setDate(today.getDate() + 14))
      },
      {
        patientId: patients[1]._id,
        doctorId: doctors[1].user._id,
        appointmentId: appointments[1]._id,
        diagnosis: 'Migraine with aura',
        medicines: [
          { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed', duration: '1 month', instructions: 'Take at first sign of migraine' },
          { name: 'Propranolol', dosage: '40mg', frequency: 'Twice daily', duration: '90 days', instructions: 'Preventive medication' }
        ],
        notes: 'Avoid triggers like bright lights and loud noises. Keep headache diary.'
      }
    ];

    for (const pres of prescriptionData) {
      await Prescription.create(pres);
      console.log(`✅ Prescription created for patient`);
    }

    // Create Reports
    const reportData = [
      {
        patientId: patients[0]._id,
        doctorId: doctors[0].user._id,
        title: 'Complete Blood Count - Annual Checkup',
        type: 'blood',
        fileUrl: 'https://example.com/reports/cbc.pdf',
        reportDate: new Date(today.setDate(today.getDate() - 7)),
        values: [
          { parameter: 'Hemoglobin', value: '14.2', normalRange: '13.5-17.5', isAbnormal: false },
          { parameter: 'White Blood Cells', value: '7.5', normalRange: '4.5-11.0', isAbnormal: false },
          { parameter: 'Platelets', value: '250', normalRange: '150-450', isAbnormal: false }
        ],
        summary: 'All parameters within normal range',
        isAbnormal: false
      },
      {
        patientId: patients[2]._id,
        doctorId: doctors[2].user._id,
        title: 'Chest X-Ray',
        type: 'xray',
        fileUrl: 'https://example.com/reports/xray.pdf',
        reportDate: new Date(today.setDate(today.getDate() - 3)),
        values: [
          { parameter: 'Lung Fields', value: 'Clear', normalRange: 'Clear', isAbnormal: false },
          { parameter: 'Heart Size', value: 'Normal', normalRange: 'Normal', isAbnormal: false }
        ],
        summary: 'No significant abnormalities detected',
        isAbnormal: false
      }
    ];

    for (const rep of reportData) {
      await Report.create(rep);
      console.log(`✅ Report created`);
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`- ${await User.countDocuments()} total users`);
    console.log(`- ${await DoctorProfile.countDocuments()} doctors`);
    console.log(`- ${await Appointment.countDocuments()} appointments`);
    console.log(`- ${await Prescription.countDocuments()} prescriptions`);
    console.log(`- ${await Report.countDocuments()} reports`);
    
    console.log('\n📝 Test Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 ADMIN:');
    console.log('   Email: admin@nexuscare.com');
    console.log('   Password: Admin@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍⚕️ DOCTORS:');
    console.log('   Email: sarah.johnson@nexuscare.com | Password: Doctor@123');
    console.log('   Email: michael.chen@nexuscare.com | Password: Doctor@123');
    console.log('   Email: emily.rodriguez@nexuscare.com | Password: Doctor@123');
    console.log('   Email: james.wilson@nexuscare.com | Password: Doctor@123');
    console.log('   Email: lisa.patel@nexuscare.com | Password: Doctor@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍👩‍👧 PATIENTS:');
    console.log('   Email: patient@nexuscare.com | Password: Patient@123');
    console.log('   Email: jane.smith@example.com | Password: Patient@123');
    console.log('   Email: robert.brown@example.com | Password: Patient@123');
    console.log('   Email: maria.garcia@example.com | Password: Patient@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💁 RECEPTIONIST:');
    console.log('   Email: receptionist@nexuscare.com | Password: Reception@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();