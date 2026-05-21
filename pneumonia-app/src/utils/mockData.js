export const simulateAnalysis = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Randomize result for demo purposes
      const isPneumonia = Math.random() > 0.3; 
      resolve({
        diagnosis: isPneumonia ? "PNEUMONIA DETECTED" : "NORMAL",
        confidence: isPneumonia ? (85 + Math.random() * 14).toFixed(1) : (92 + Math.random() * 7).toFixed(1),
        type: isPneumonia ? "Viral Pneumonia" : "Healthy Lung Tissue",
        severity: isPneumonia ? "Moderate" : "None",
        heatmapUrl: "https://placehold.co/600x600/f43f5e/ffffff?text=Heatmap+Overlay", // Mock overlay
      });
    }, 3000); // 3 second delay for "Scanning"
  });
};

export const sampleImages = [
  { id: 1, src: "https://placehold.co/150x150/202020/FFF?text=XRay+1", label: "Sample A" },
  { id: 2, src: "https://placehold.co/150x150/202020/FFF?text=XRay+2", label: "Sample B" },
  { id: 3, src: "https://placehold.co/150x150/202020/FFF?text=XRay+3", label: "Sample C" },
];

// Patient History Mock Data
export const patientHistoryData = [
  {
    id: 'SCN-9921',
    date: new Date('2024-10-12'),
    status: 'PNEUMONIA',
    confidence: 94.2,
    severity: 'Moderate',
    type: 'Viral Pneumonia',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Oct+12',
    heatmapImage: 'https://placehold.co/400x400/f43f5e/ffffff?text=Heatmap+Oct+12',
    aiNotes: 'Opacity detected in lower right lobe. Bilateral infiltrates present. Recommended immediate treatment.',
    doctorNotes: 'Patient admitted. Started on antibiotics. Monitor closely.',
  },
  {
    id: 'SCN-9854',
    date: new Date('2024-10-15'),
    status: 'PNEUMONIA',
    confidence: 88.7,
    severity: 'Moderate',
    type: 'Viral Pneumonia',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Oct+15',
    heatmapImage: 'https://placehold.co/400x400/f43f5e/ffffff?text=Heatmap+Oct+15',
    aiNotes: 'Slight improvement in right lobe. Left lobe showing persistent opacity. Continue treatment.',
    doctorNotes: 'Patient responding to treatment. Fever reduced.',
  },
  {
    id: 'SCN-9732',
    date: new Date('2024-10-19'),
    status: 'PNEUMONIA',
    confidence: 76.3,
    severity: 'Mild',
    type: 'Viral Pneumonia',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Oct+19',
    heatmapImage: 'https://placehold.co/400x400/f97316/ffffff?text=Heatmap+Oct+19',
    aiNotes: 'Significant improvement. Opacity reducing in both lobes. Recovery progressing well.',
    doctorNotes: 'Patient stable. Breathing improved. Continue medication.',
  },
  {
    id: 'SCN-9621',
    date: new Date('2024-10-23'),
    status: 'IMPROVING',
    confidence: 58.1,
    severity: 'Mild',
    type: 'Residual Changes',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Oct+23',
    heatmapImage: 'https://placehold.co/400x400/eab308/ffffff?text=Heatmap+Oct+23',
    aiNotes: 'Minimal opacity remaining. Lung fields clearing. Near complete resolution.',
    doctorNotes: 'Excellent progress. Plan discharge if next scan is clear.',
  },
  {
    id: 'SCN-9512',
    date: new Date('2024-10-26'),
    status: 'NORMAL',
    confidence: 32.4,
    severity: 'None',
    type: 'Healthy Lung Tissue',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Oct+26',
    heatmapImage: 'https://placehold.co/400x400/10b981/ffffff?text=Heatmap+Oct+26',
    aiNotes: 'Clear lung fields. No opacity detected. Complete recovery achieved.',
    doctorNotes: 'Patient discharged. Follow-up in 2 weeks.',
  },
  {
    id: 'SCN-9401',
    date: new Date('2024-11-02'),
    status: 'NORMAL',
    confidence: 28.9,
    severity: 'None',
    type: 'Healthy Lung Tissue',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Nov+02',
    heatmapImage: 'https://placehold.co/400x400/10b981/ffffff?text=Heatmap+Nov+02',
    aiNotes: 'Routine follow-up scan. Lung fields remain clear. No abnormalities detected.',
    doctorNotes: 'Follow-up visit. Patient doing well. No concerns.',
  },
  {
    id: 'SCN-9298',
    date: new Date('2024-11-16'),
    status: 'NORMAL',
    confidence: 25.3,
    severity: 'None',
    type: 'Healthy Lung Tissue',
    originalImage: 'https://placehold.co/400x400/202020/FFF?text=XRay+Nov+16',
    heatmapImage: 'https://placehold.co/400x400/10b981/ffffff?text=Heatmap+Nov+16',
    aiNotes: 'Final follow-up scan. Excellent lung health maintained. No recurrence.',
    doctorNotes: 'Patient fully recovered. Cleared for normal activities.',
  },
];