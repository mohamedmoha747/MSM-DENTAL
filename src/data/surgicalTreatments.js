// Structured data for the Our Surgical Treatments section.
// Replace `null` image fields with paths under `/images/surgical-treatments/...`
// once actual patient-consented clinical photographs are ready.

export const surgicalTreatments = [
  {
    id: '01',
    slug: 'dental-implants',
    title: 'Dental Implants',
    category: 'Surgical Implantology',
    shortDescription:
      'Precision surgical placement of biocompatible titanium implants to restore missing teeth, bite function, and long-term jawbone stability.',
    overview:
      'Dental implant surgery provides a stable, long-term foundation for replacing single or multiple missing teeth. Every case begins with clinical evaluation and radiographic planning to determine bone volume, implant positioning, and prosthetic alignment for predictable function and natural aesthetics.',
    clinicalHighlights: [
      'Comprehensive diagnostic evaluation and 3D radiographic treatment planning',
      'Precision surgical placement using biocompatible implant systems',
      'Preservation of surrounding jawbone structure and natural bite balance',
      'Structured healing follow-ups and custom final prosthetic restoration',
    ],
    // Main treatment photograph (e.g., '/images/surgical-treatments/dental-implants/main.jpg')
    treatmentImage: '/images/surgical-treatments/dental-implants/clinical/1.png',
    treatmentImageAlt: 'Panoramic radiograph showing dental implant placement at MSM Dental Clinic',
    clinicalNotice: null,
    // Add as many patient cases as needed by appending objects to this array.
    beforeAfterCases: [
      {
        id: 'implant-case-1',
        caseLabel: 'Case 01',
        title: 'Single-Tooth Implant Restoration',
        description:
          'Pre-operative edentulous site evaluation followed by surgical implant placement and final prosthetic crown restoration.',
        // e.g., '/images/surgical-treatments/dental-implants/before-after/case-1-before.jpg'
        beforeImage: '/images/surgical-treatments/dental-implants/before-after/case-1-before.jpg',
        beforeAlt: 'Dental Implants Case 01 - Before surgical treatment',
        // e.g., '/images/surgical-treatments/dental-implants/before-after/case-1-after.jpg'
        afterImage: '/images/surgical-treatments/dental-implants/before-after/case-1-after.jpg',
        afterAlt: 'Dental Implants Case 01 - After surgical treatment',
      },
      {
        id: 'implant-case-2',
        caseLabel: 'Case 02',
        title: 'Multi-Unit Implant Rehabilitation',
        description:
          'Planned implant placement designed to restore chewing stability and balanced occlusion.',
        beforeImage: '/images/surgical-treatments/dental-implants/before-after/case-2-before.jpg',
        beforeAlt: 'Dental Implants Case 02 - Before surgical treatment',
        afterImage: '/images/surgical-treatments/dental-implants/before-after/case-2-after.jpg',
        afterAlt: 'Dental Implants Case 02 - After surgical treatment',
      },
      {
        id: 'implant-case-3',
        caseLabel: 'Case 03',
        title: 'Posterior Dental Implant Placement',
        description:
          'Pre-operative posterior edentulous ridge evaluation followed by surgical dental implant placement.',
        beforeImage: '/images/surgical-treatments/dental-implants/before-after/case-3-before.jpg',
        beforeAlt: 'Dental Implants Case 03 - Before surgical treatment',
        afterImage: '/images/surgical-treatments/dental-implants/before-after/case-3-after.jpg',
        afterAlt: 'Dental Implants Case 03 - After surgical treatment',
      },
      {
        id: 'implant-case-4',
        caseLabel: 'Case 04',
        title: 'Mandibular Premolar Implant Placement',
        description:
          'Pre-operative missing tooth site assessment followed by precision dental implant placement between adjacent teeth.',
        beforeImage: '/images/surgical-treatments/dental-implants/before-after/case-4-before.jpg',
        beforeAlt: 'Dental Implants Case 04 - Before surgical treatment',
        afterImage: '/images/surgical-treatments/dental-implants/before-after/case-4-after.jpg',
        afterAlt: 'Dental Implants Case 04 - After surgical treatment',
      },
    ],
    // Additional clinical case photographs (e.g., surgical planning, healing milestones).
    clinicalPhotos: [
      {
        id: 'implant-clinical-1',
        src: '/images/surgical-treatments/dental-implants/clinical/1.png',
        alt: 'Panoramic radiograph showing dental implant placement, Dental Implants clinical case 1',
        caption: 'Clinical Case Photograph 01 — Panoramic radiograph documenting dental implant placement',
      },
      {
        id: 'implant-clinical-2',
        src: '/images/surgical-treatments/dental-implants/clinical/2.jpg',
        alt: 'Panoramic radiograph showing multiple dental implants, Dental Implants clinical case 2',
        caption: 'Clinical Case Photograph 02 — Panoramic radiograph documenting multi-implant placement',
      },
      {
        id: 'implant-clinical-3',
        src: '/images/surgical-treatments/dental-implants/clinical/3.png',
        alt: 'Panoramic radiograph showing implant placement in the upper arch, Dental Implants clinical case 3',
        caption: 'Clinical Case Photograph 03 — Panoramic radiograph documenting implant placement review',
      },
    ],
  },
  {
    id: '02',
    slug: 'mucoepidermoid-carcinoma',
    title: 'Mucoepidermoid Carcinoma',
    category: 'Oral & Maxillofacial Oncology',
    shortDescription:
      'Specialized surgical evaluation, excision, and reconstructive management for salivary gland mucoepidermoid carcinoma with multidisciplinary follow-up.',
    overview:
      'Mucoepidermoid carcinoma is a salivary gland malignancy requiring careful clinical staging, imaging assessment, and specialized oral and maxillofacial surgical management. Treatment planning is individualized according to tumor grade, anatomical location, and histopathological findings, with a focus on safe surgical margins, functional preservation, and structured long-term follow-up.',
    clinicalHighlights: [
      'Thorough clinical examination, diagnostic imaging, and histopathological confirmation',
      'Individualized surgical excision planned according to tumor location and grade',
      'Reconstructive planning aimed at preserving oral function and anatomical form',
      'Coordinated post-operative monitoring and long-term clinical surveillance',
    ],
    // Main treatment photograph (e.g., '/images/surgical-treatments/mucoepidermoid-carcinoma/main.jpg')
    treatmentImage: '/images/surgical-treatments/mucoepidermoid-carcinoma/main.jpg',
    treatmentImageAlt: 'Surgical specimen photograph for Mucoepidermoid Carcinoma treatment at MSM Dental Clinic',
    clinicalNotice:
      'Clinical documentation policy: Only medically appropriate, patient-consented clinical photographs and documented surgical outcomes are published here. Surgical planning and clinical outcomes vary according to individual diagnosis, tumor grade, and staging.',
    beforeAfterCases: [
      {
        id: 'mec-case-1',
        caseLabel: 'Case 01',
        title: 'Documented Surgical Excision & Healing',
        description:
          'Pre-operative clinical presentation and documented post-operative surgical healing following planned excision and follow-up care.',
        beforeImage: null,
        beforeAlt: 'Mucoepidermoid Carcinoma Case 01 - Before surgical treatment',
        afterImage: null,
        afterAlt: 'Mucoepidermoid Carcinoma Case 01 - Documented post-operative outcome',
      },
      {
        id: 'mec-case-2',
        caseLabel: 'Case 02',
        title: 'Surgical Management & Functional Reconstruction',
        description:
          'Consented clinical documentation illustrating pre-operative assessment and post-operative anatomical reconstruction.',
        beforeImage: null,
        beforeAlt: 'Mucoepidermoid Carcinoma Case 02 - Before surgical treatment',
        afterImage: null,
        afterAlt: 'Mucoepidermoid Carcinoma Case 02 - Documented post-operative outcome',
      },
    ],
    clinicalPhotos: [
      {
        id: 'mec-clinical-2',
        src: '/images/surgical-treatments/mucoepidermoid-carcinoma/clinical/2.png',
        alt: 'Mucoepidermoid Carcinoma intraoral palatal clinical presentation',
        caption: 'Clinical Case Photograph 01 — Pre-operative intraoral palatal clinical presentation',
      },
      {
        id: 'mec-clinical-1',
        src: '/images/surgical-treatments/mucoepidermoid-carcinoma/clinical/1.jpg',
        alt: 'Mucoepidermoid Carcinoma excised surgical specimen photograph',
        caption: 'Clinical Case Photograph 02 — Excised surgical specimen documentation',
      },
      {
        id: 'mec-clinical-3',
        src: '/images/surgical-treatments/mucoepidermoid-carcinoma/clinical/3.png',
        alt: 'Panoramic radiograph clinical documentation',
        caption: 'Clinical Case Photograph 03 — Radiographic clinical documentation',
      },
      {
        id: 'mec-clinical-4',
        src: '/images/surgical-treatments/mucoepidermoid-carcinoma/clinical/4.png',
        alt: 'Axial CT scan clinical documentation of the maxillary region',
        caption: 'Clinical Case Photograph 04 — Axial CT scan documentation',
      },
    ],
  },
];

export const getSurgicalTreatmentBySlug = (slug) =>
  surgicalTreatments.find((item) => item.slug === slug) || null;
