const symptomDatabase = {
  'fever': {
    conditions: ['Common Cold', 'Influenza', 'COVID-19', 'Infection'],
    severity: 'medium',
    advice: 'Monitor temperature, stay hydrated, rest. Consult doctor if fever exceeds 103°F or lasts more than 3 days.'
  },
  'cough': {
    conditions: ['Common Cold', 'Bronchitis', 'Allergies', 'COVID-19'],
    severity: 'low',
    advice: 'Use honey for relief, stay hydrated. Seek care if coughing blood or difficulty breathing.'
  },
  'headache': {
    conditions: ['Tension Headache', 'Migraine', 'Dehydration', 'Sinusitis'],
    severity: 'low',
    advice: 'Rest in dark room, stay hydrated. Emergency if sudden severe headache or with neurological symptoms.'
  },
  'chest pain': {
    conditions: ['Heart-related Issues', 'Anxiety', 'Muscle Strain', 'Acid Reflux'],
    severity: 'high',
    advice: 'SEEK EMERGENCY CARE IMMEDIATELY if severe, crushing, or radiating to arm/jaw.'
  },
  'shortness of breath': {
    conditions: ['Asthma', 'COVID-19', 'Anxiety', 'Heart Issues'],
    severity: 'high',
    advice: 'Seek immediate medical attention if sudden or severe.'
  }
};

const analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms, age, gender, medicalHistory } = req.body;
    
    const symptomsList = symptoms.map(s => s.toLowerCase());
    const possibleConditions = new Set();
    let highestSeverity = 'low';
    let advice = '';
    
    for (const symptom of symptomsList) {
      const analysis = symptomDatabase[symptom];
      if (analysis) {
        analysis.conditions.forEach(c => possibleConditions.add(c));
        if (analysis.severity === 'high') highestSeverity = 'high';
        else if (analysis.severity === 'medium' && highestSeverity !== 'high') highestSeverity = 'medium';
        advice += analysis.advice + ' ';
      }
    }
    
    // Calculate risk score
    let riskScore = 0;
    if (highestSeverity === 'high') riskScore = 75 + Math.random() * 20;
    else if (highestSeverity === 'medium') riskScore = 40 + Math.random() * 30;
    else riskScore = 10 + Math.random() * 25;
    
    // Check for risk factors based on age
    if (age > 60) riskScore += 15;
    if (age < 5) riskScore += 10;
    
    res.json({
      possibleConditions: Array.from(possibleConditions),
      severity: highestSeverity,
      riskScore: Math.min(riskScore, 100),
      advice: advice.trim(),
      disclaimer: "This is an AI-assisted analysis and not a medical diagnosis. Always consult a healthcare professional.",
      recommendedAction: highestSeverity === 'high' ? 'emergency' : 'consult',
      suggestedSpecialists: ['General Physician', ...(highestSeverity === 'high' ? ['Emergency Medicine'] : [])]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const healthRiskAnalysis = async (req, res) => {
  try {
    const { age, weight, height, bloodPressure, diabetesHistory, heartHistory, smoking, exercise } = req.body;
    
    let riskScore = 0;
    const bmi = weight / ((height/100) ** 2);
    
    // BMI risk
    if (bmi > 30) riskScore += 25;
    else if (bmi > 25) riskScore += 10;
    else if (bmi < 18.5) riskScore += 5;
    
    // Age risk
    if (age > 60) riskScore += 30;
    else if (age > 50) riskScore += 20;
    else if (age > 40) riskScore += 10;
    
    // Medical history risk
    if (diabetesHistory) riskScore += 20;
    if (heartHistory) riskScore += 30;
    if (smoking === 'current') riskScore += 25;
    else if (smoking === 'past') riskScore += 10;
    
    // Exercise impact
    if (exercise === 'none') riskScore += 15;
    else if (exercise === 'regular') riskScore -= 10;
    
    // Blood pressure risk
    if (bloodPressure) {
      const [sys, dia] = bloodPressure.split('/');
      if (sys > 140 || dia > 90) riskScore += 20;
      else if (sys > 120 || dia > 80) riskScore += 10;
    }
    
    const finalRisk = Math.min(riskScore, 100);
    let riskLevel = 'Low';
    if (finalRisk > 70) riskLevel = 'High';
    else if (finalRisk > 40) riskLevel = 'Moderate';
    
    const recommendations = [];
    if (finalRisk > 70) recommendations.push('Schedule immediate comprehensive health checkup');
    if (bmi > 30) recommendations.push('Consult a nutritionist for weight management');
    if (exercise === 'none') recommendations.push('Start with 30 minutes of moderate exercise daily');
    if (smoking === 'current') recommendations.push('Join smoking cessation program');
    
    res.json({
      riskScore: finalRisk,
      riskLevel,
      bmi: bmi.toFixed(1),
      recommendations,
      preventiveMeasures: [
        'Annual health checkup',
        'Balanced diet',
        'Regular exercise',
        'Stress management',
        'Adequate sleep'
      ]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { analyzeSymptoms, healthRiskAnalysis };