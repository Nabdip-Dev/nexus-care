const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const symptomDatabase = {
  fever: { conditions: ['Common Cold', 'Influenza', 'COVID-19'], severity: 'medium', advice: 'Rest and stay hydrated' },
  cough: { conditions: ['Common Cold', 'Bronchitis', 'COVID-19'], severity: 'medium', advice: 'Use honey for relief' },
  headache: { conditions: ['Tension', 'Migraine', 'Dehydration'], severity: 'low', advice: 'Rest in dark room' },
  'chest pain': { conditions: ['Heart Issues', 'Anxiety'], severity: 'high', advice: 'SEEK EMERGENCY CARE' },
  'shortness of breath': { conditions: ['Asthma', 'COVID-19'], severity: 'high', advice: 'Seek medical attention' },
  nausea: { conditions: ['Food Poisoning', 'Pregnancy', 'Viral Infection'], severity: 'low', advice: 'Stay hydrated' },
  fatigue: { conditions: ['Anemia', 'Thyroid Issues', 'Depression'], severity: 'low', advice: 'Get adequate sleep' },
  'sore throat': { conditions: ['Strep Throat', 'Common Cold', 'Allergies'], severity: 'low', advice: 'Gargle with salt water' },
  'muscle pain': { conditions: ['Flu', 'Fibromyalgia', 'Overexertion'], severity: 'low', advice: 'Rest and stretch' },
  dizziness: { conditions: ['Low Blood Pressure', 'Anemia', 'Inner Ear Issues'], severity: 'medium', advice: 'Sit down immediately' }
};

router.use(protect);

router.post('/analyze', async (req, res) => {
  try {
    const { symptoms, age, gender, medicalHistory } = req.body;
    
    const conditions = new Set();
    let highestSeverity = 'low';
    let advice = [];
    
    for (const symptom of symptoms) {
      const s = symptom.toLowerCase();
      const data = symptomDatabase[s];
      if (data) {
        data.conditions.forEach(c => conditions.add(c));
        if (data.severity === 'high') highestSeverity = 'high';
        else if (data.severity === 'medium' && highestSeverity !== 'high') highestSeverity = 'medium';
        advice.push(data.advice);
      }
    }
    
    let riskScore = highestSeverity === 'high' ? 75 : highestSeverity === 'medium' ? 45 : 20;
    if (age > 60) riskScore += 15;
    if (age < 5) riskScore += 10;
    if (medicalHistory && medicalHistory.toLowerCase().includes('diabetes')) riskScore += 10;
    if (medicalHistory && medicalHistory.toLowerCase().includes('heart')) riskScore += 15;
    
    res.json({
      possibleConditions: Array.from(conditions),
      severity: highestSeverity,
      riskScore: Math.min(riskScore, 100),
      advice: advice.join(' '),
      disclaimer: "This is an AI-assisted analysis. Always consult a healthcare professional.",
      recommendedAction: highestSeverity === 'high' ? 'emergency' : 'consult'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/health-risk', async (req, res) => {
  try {
    const { age, weight, height, bloodPressure, diabetesHistory, heartHistory, smoking, exercise } = req.body;
    
    let riskScore = 0;
    const bmi = weight / ((height/100) ** 2);
    
    if (bmi > 30) riskScore += 25;
    else if (bmi > 25) riskScore += 10;
    if (age > 60) riskScore += 30;
    else if (age > 50) riskScore += 20;
    else if (age > 40) riskScore += 10;
    if (diabetesHistory) riskScore += 20;
    if (heartHistory) riskScore += 30;
    if (smoking === 'current') riskScore += 25;
    if (exercise === 'none') riskScore += 15;
    
    const finalRisk = Math.min(riskScore, 100);
    let riskLevel = 'Low';
    if (finalRisk > 70) riskLevel = 'High';
    else if (finalRisk > 40) riskLevel = 'Moderate';
    
    const recommendations = [];
    if (finalRisk > 70) recommendations.push('Schedule immediate health checkup');
    if (bmi > 30) recommendations.push('Consult a nutritionist');
    if (exercise === 'none') recommendations.push('Start regular exercise');
    if (smoking === 'current') recommendations.push('Join smoking cessation program');
    
    res.json({
      riskScore: finalRisk,
      riskLevel,
      bmi: bmi.toFixed(1),
      recommendations,
      preventiveMeasures: ['Annual health checkup', 'Balanced diet', 'Regular exercise', 'Stress management']
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;