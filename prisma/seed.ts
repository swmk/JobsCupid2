import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const singaporeJobs = [
  // Technology & Software
  {
    title: 'Senior Full Stack Developer',
    company: 'DBS Bank',
    location: 'Singapore (Marina Bay)',
    description: 'Join our digital transformation team to build next-generation banking solutions. Work with React, Node.js, and cloud technologies to create innovative financial products.',
    requirements: JSON.stringify({
      requiredSkills: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB', 'RESTful APIs'],
      preferredSkills: ['Kubernetes', 'GraphQL', 'Microservices', 'Docker', 'CI/CD'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Computer Science', 'Bachelor in Information Technology'],
      certifications: ['AWS Certified Developer', 'Azure Developer Associate'],
    }),
    industry: 'Technology',
    level: 'senior',
    salary: 'SGD 8,000 - 12,000/month',
  },
  {
    title: 'Machine Learning Engineer',
    company: 'Grab',
    location: 'Singapore (One-North)',
    description: 'Build and deploy ML models for ride-hailing optimization, fraud detection, and demand forecasting. Work with big data and cutting-edge AI technologies.',
    requirements: JSON.stringify({
      requiredSkills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Data Analysis', 'SQL'],
      preferredSkills: ['Spark', 'Kubernetes', 'MLOps', 'Deep Learning', 'NLP'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Master in Computer Science', 'Master in Data Science', 'PhD in AI'],
      certifications: ['TensorFlow Developer Certificate', 'AWS ML Specialty'],
    }),
    industry: 'Technology',
    level: 'mid',
    salary: 'SGD 7,000 - 10,000/month',
  },
  {
    title: 'DevOps Lead Engineer',
    company: 'Shopee',
    location: 'Singapore (Science Park)',
    description: 'Lead DevOps initiatives for Southeast Asia\'s largest e-commerce platform. Design and implement CI/CD pipelines, infrastructure automation, and monitoring solutions.',
    requirements: JSON.stringify({
      requiredSkills: ['Kubernetes', 'Docker', 'Jenkins', 'AWS', 'Terraform', 'Linux'],
      preferredSkills: ['Ansible', 'Prometheus', 'Grafana', 'GitLab CI', 'Helm'],
      minYearsExperience: 6,
      maxYearsExperience: 10,
      education: ['Bachelor in Computer Engineering', 'Bachelor in Computer Science'],
      certifications: ['CKA', 'AWS Solutions Architect', 'Terraform Associate'],
    }),
    industry: 'Technology',
    level: 'lead',
    salary: 'SGD 10,000 - 15,000/month',
  },
  {
    title: 'Frontend Developer',
    company: 'Sea Group',
    location: 'Singapore (Tanjong Pagar)',
    description: 'Create beautiful, responsive user interfaces for our gaming and e-commerce platforms. Work with modern JavaScript frameworks and collaborate with UX designers.',
    requirements: JSON.stringify({
      requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Redux', 'Webpack'],
      preferredSkills: ['TypeScript', 'Next.js', 'Tailwind CSS', 'Jest', 'Cypress'],
      minYearsExperience: 2,
      maxYearsExperience: 4,
      education: ['Bachelor in Computer Science', 'Diploma in IT'],
      certifications: [],
    }),
    industry: 'Technology',
    level: 'mid',
    salary: 'SGD 5,000 - 7,500/month',
  },
  {
    title: 'Data Scientist',
    company: 'GovTech Singapore',
    location: 'Singapore (Jurong East)',
    description: 'Apply data science to solve national challenges in healthcare, transportation, and urban planning. Work with government agencies to drive evidence-based policymaking.',
    requirements: JSON.stringify({
      requiredSkills: ['Python', 'R', 'Statistics', 'Data Visualization', 'SQL', 'Machine Learning'],
      preferredSkills: ['Tableau', 'Power BI', 'Spark', 'Big Data', 'A/B Testing'],
      minYearsExperience: 3,
      maxYearsExperience: 5,
      education: ['Master in Statistics', 'Master in Data Science', 'Bachelor in Mathematics'],
      certifications: ['Google Data Analytics', 'Microsoft Certified Data Analyst'],
    }),
    industry: 'Technology',
    level: 'mid',
    salary: 'SGD 6,000 - 9,000/month',
  },

  // Finance & Banking
  {
    title: 'Investment Analyst',
    company: 'Temasek Holdings',
    location: 'Singapore (Orchard)',
    description: 'Conduct investment research and due diligence on potential opportunities across Asia-Pacific. Analyze financial statements, market trends, and competitive landscapes.',
    requirements: JSON.stringify({
      requiredSkills: ['Financial Modeling', 'Equity Research', 'Excel', 'Bloomberg Terminal', 'Valuation'],
      preferredSkills: ['Private Equity', 'Venture Capital', 'CFA Level 1', 'Python for Finance'],
      minYearsExperience: 3,
      maxYearsExperience: 5,
      education: ['Bachelor in Finance', 'Bachelor in Economics', 'MBA'],
      certifications: ['CFA', 'CAIA'],
    }),
    industry: 'Finance',
    level: 'mid',
    salary: 'SGD 7,000 - 11,000/month',
  },
  {
    title: 'Risk Manager',
    company: 'Standard Chartered Bank',
    location: 'Singapore (Marina Bay)',
    description: 'Manage operational and credit risk across corporate banking portfolio. Develop risk frameworks and ensure compliance with MAS regulations.',
    requirements: JSON.stringify({
      requiredSkills: ['Risk Management', 'Basel III', 'Financial Analysis', 'Compliance', 'Excel'],
      preferredSkills: ['Credit Risk', 'Market Risk', 'VaR Models', 'Python', 'SQL'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Finance', 'Master in Risk Management'],
      certifications: ['FRM', 'PRM', 'CISA'],
    }),
    industry: 'Finance',
    level: 'senior',
    salary: 'SGD 9,000 - 13,000/month',
  },
  {
    title: 'Wealth Management Advisor',
    company: 'UBS',
    location: 'Singapore (Raffles Place)',
    description: 'Provide personalized wealth management solutions to high-net-worth individuals. Build long-term client relationships and advise on investment strategies.',
    requirements: JSON.stringify({
      requiredSkills: ['Wealth Management', 'Portfolio Management', 'Client Relationship', 'Financial Planning'],
      preferredSkills: ['Estate Planning', 'Tax Planning', 'Alternative Investments', 'Structured Products'],
      minYearsExperience: 4,
      maxYearsExperience: 7,
      education: ['Bachelor in Finance', 'Bachelor in Business'],
      certifications: ['CFP', 'CFA', 'CIWM'],
    }),
    industry: 'Finance',
    level: 'senior',
    salary: 'SGD 8,000 - 15,000/month + Commission',
  },
  {
    title: 'Compliance Officer',
    company: 'OCBC Bank',
    location: 'Singapore (Raffles Place)',
    description: 'Ensure adherence to banking regulations and internal policies. Conduct compliance reviews, risk assessments, and staff training on AML/CFT requirements.',
    requirements: JSON.stringify({
      requiredSkills: ['Compliance', 'AML', 'KYC', 'Regulatory Reporting', 'Risk Assessment'],
      preferredSkills: ['MAS Regulations', 'FATF Standards', 'Transaction Monitoring', 'Due Diligence'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Bachelor in Law', 'Bachelor in Business'],
      certifications: ['CAMS', 'ICA Diploma'],
    }),
    industry: 'Finance',
    level: 'mid',
    salary: 'SGD 6,500 - 9,500/month',
  },

  // Healthcare & Pharmaceuticals
  {
    title: 'Clinical Research Associate',
    company: 'National University Hospital',
    location: 'Singapore (Kent Ridge)',
    description: 'Coordinate clinical trials for new medical treatments. Monitor study protocols, collect data, and ensure compliance with GCP and IRB requirements.',
    requirements: JSON.stringify({
      requiredSkills: ['Clinical Research', 'GCP', 'Data Collection', 'Protocol Review', 'Patient Recruitment'],
      preferredSkills: ['EDC Systems', 'Medical Terminology', 'Statistical Analysis', 'Regulatory Affairs'],
      minYearsExperience: 2,
      maxYearsExperience: 4,
      education: ['Bachelor in Life Sciences', 'Bachelor in Pharmacy', 'Bachelor in Nursing'],
      certifications: ['CCRP', 'SOCRA CCRP'],
    }),
    industry: 'Healthcare',
    level: 'mid',
    salary: 'SGD 4,500 - 6,500/month',
  },
  {
    title: 'Regulatory Affairs Manager',
    company: 'Novartis',
    location: 'Singapore (Biopolis)',
    description: 'Lead regulatory submissions for pharmaceutical products in APAC markets. Liaise with health authorities and ensure compliance with local regulations.',
    requirements: JSON.stringify({
      requiredSkills: ['Regulatory Affairs', 'Drug Registration', 'CMC', 'Health Authority Communication'],
      preferredSkills: ['ASEAN CTD', 'HSA Submissions', 'GMP', 'Pharmacovigilance'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Pharmacy', 'Master in Regulatory Affairs', 'PhD in Pharmaceutical Sciences'],
      certifications: ['RAC', 'RAC-APAC'],
    }),
    industry: 'Healthcare',
    level: 'senior',
    salary: 'SGD 8,000 - 12,000/month',
  },
  {
    title: 'Medical Laboratory Technologist',
    company: 'Singapore General Hospital',
    location: 'Singapore (Outram)',
    description: 'Perform diagnostic laboratory tests on patient samples. Operate sophisticated lab equipment and ensure accurate, timely results for clinical decision-making.',
    requirements: JSON.stringify({
      requiredSkills: ['Laboratory Testing', 'Quality Control', 'Hematology', 'Clinical Chemistry', 'Microbiology'],
      preferredSkills: ['Molecular Diagnostics', 'Immunology', 'Blood Banking', 'LIS Systems'],
      minYearsExperience: 2,
      maxYearsExperience: 5,
      education: ['Diploma in Biomedical Science', 'Bachelor in Medical Laboratory Science'],
      certifications: ['ABMLS', 'ASCP MLT'],
    }),
    industry: 'Healthcare',
    level: 'mid',
    salary: 'SGD 3,500 - 5,000/month',
  },

  // Engineering & Manufacturing
  {
    title: 'Process Engineer',
    company: 'Micron Technology',
    location: 'Singapore (Woodlands)',
    description: 'Optimize semiconductor manufacturing processes. Troubleshoot yield issues, implement process improvements, and support new product introductions.',
    requirements: JSON.stringify({
      requiredSkills: ['Process Engineering', 'Semiconductor Manufacturing', 'Six Sigma', 'Root Cause Analysis', 'SPC'],
      preferredSkills: ['Lean Manufacturing', 'DOE', 'Minitab', 'Cleanroom Operations', 'Yield Enhancement'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Bachelor in Chemical Engineering', 'Bachelor in Materials Science', 'Bachelor in Electrical Engineering'],
      certifications: ['Six Sigma Green Belt', 'PMP'],
    }),
    industry: 'Engineering',
    level: 'mid',
    salary: 'SGD 5,500 - 8,000/month',
  },
  {
    title: 'Mechanical Design Engineer',
    company: 'Rolls-Royce',
    location: 'Singapore (Seletar Aerospace Park)',
    description: 'Design and develop aircraft engine components. Create CAD models, perform FEA simulations, and support certification and testing activities.',
    requirements: JSON.stringify({
      requiredSkills: ['Mechanical Design', 'SolidWorks', 'CATIA', 'FEA', 'GD&T', 'CAD'],
      preferredSkills: ['Aerospace Engineering', 'CFD', 'Composite Materials', 'ANSYS', 'Tolerance Analysis'],
      minYearsExperience: 4,
      maxYearsExperience: 7,
      education: ['Bachelor in Mechanical Engineering', 'Master in Aerospace Engineering'],
      certifications: ['Professional Engineer (Singapore)', 'CSWA'],
    }),
    industry: 'Engineering',
    level: 'senior',
    salary: 'SGD 6,500 - 9,500/month',
  },
  {
    title: 'Quality Assurance Engineer',
    company: 'Abbott Laboratories',
    location: 'Singapore (Tuas)',
    description: 'Ensure quality compliance in medical device manufacturing. Conduct audits, investigate deviations, and drive continuous improvement initiatives.',
    requirements: JSON.stringify({
      requiredSkills: ['Quality Assurance', 'ISO 13485', 'GMP', 'CAPA', 'Auditing', 'Documentation'],
      preferredSkills: ['FDA 21 CFR Part 820', 'Risk Management', 'Validation', 'Supplier Quality'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Bachelor in Engineering', 'Bachelor in Life Sciences'],
      certifications: ['CQE', 'ASQ Quality Auditor', 'ISO 13485 Lead Auditor'],
    }),
    industry: 'Engineering',
    level: 'mid',
    salary: 'SGD 5,000 - 7,500/month',
  },

  // Sales & Marketing
  {
    title: 'Enterprise Sales Manager',
    company: 'Salesforce',
    location: 'Singapore (Suntec City)',
    description: 'Drive enterprise sales for CRM solutions across Southeast Asia. Manage sales cycles, build C-level relationships, and exceed revenue targets.',
    requirements: JSON.stringify({
      requiredSkills: ['Enterprise Sales', 'B2B Sales', 'Account Management', 'SaaS', 'Negotiation', 'CRM'],
      preferredSkills: ['Salesforce Product Knowledge', 'Solution Selling', 'Sales Forecasting', 'Stakeholder Management'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Business', 'Bachelor in Marketing', 'MBA'],
      certifications: ['Salesforce Certified Administrator', 'Challenger Sales'],
    }),
    industry: 'Technology',
    level: 'senior',
    salary: 'SGD 9,000 - 14,000/month + Commission',
  },
  {
    title: 'Digital Marketing Manager',
    company: 'Lazada',
    location: 'Singapore (Pioneer)',
    description: 'Lead digital marketing campaigns across SEA region. Manage SEM, social media, email marketing, and marketing analytics to drive customer acquisition.',
    requirements: JSON.stringify({
      requiredSkills: ['Digital Marketing', 'Google Ads', 'Facebook Ads', 'SEO', 'SEM', 'Analytics'],
      preferredSkills: ['Marketing Automation', 'A/B Testing', 'Growth Hacking', 'Influencer Marketing', 'Performance Marketing'],
      minYearsExperience: 4,
      maxYearsExperience: 7,
      education: ['Bachelor in Marketing', 'Bachelor in Business'],
      certifications: ['Google Ads Certification', 'Google Analytics', 'HubSpot Marketing'],
    }),
    industry: 'Technology',
    level: 'senior',
    salary: 'SGD 7,000 - 10,000/month',
  },
  {
    title: 'Business Development Executive',
    company: 'Stripe',
    location: 'Singapore (Downtown)',
    description: 'Identify and pursue new business opportunities in fintech space. Build partnerships, negotiate contracts, and expand market presence in Asia.',
    requirements: JSON.stringify({
      requiredSkills: ['Business Development', 'Partnership Management', 'Market Research', 'Negotiation', 'Sales'],
      preferredSkills: ['Fintech Knowledge', 'Payment Processing', 'API Integration', 'Strategic Planning'],
      minYearsExperience: 3,
      maxYearsExperience: 5,
      education: ['Bachelor in Business', 'Bachelor in Economics'],
      certifications: [],
    }),
    industry: 'Technology',
    level: 'mid',
    salary: 'SGD 6,000 - 9,000/month',
  },

  // Human Resources & Operations
  {
    title: 'HR Business Partner',
    company: 'Google Singapore',
    location: 'Singapore (Mapletree Business City)',
    description: 'Partner with business leaders on talent strategy, organizational development, and employee relations. Drive HR initiatives aligned with business objectives.',
    requirements: JSON.stringify({
      requiredSkills: ['HR Business Partnering', 'Talent Management', 'Employee Relations', 'HR Analytics', 'Change Management'],
      preferredSkills: ['Compensation & Benefits', 'Succession Planning', 'Diversity & Inclusion', 'HRIS'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in HR Management', 'Bachelor in Psychology', 'Master in HR'],
      certifications: ['SHRM-CP', 'CIPD', 'PHRi'],
    }),
    industry: 'Technology',
    level: 'senior',
    salary: 'SGD 7,500 - 11,000/month',
  },
  {
    title: 'Talent Acquisition Specialist',
    company: 'ByteDance',
    location: 'Singapore (One-North)',
    description: 'Lead end-to-end recruitment for tech roles. Source passive candidates, conduct interviews, and build talent pipelines for rapid growth.',
    requirements: JSON.stringify({
      requiredSkills: ['Talent Acquisition', 'Recruitment', 'Sourcing', 'Interviewing', 'ATS', 'LinkedIn Recruiter'],
      preferredSkills: ['Tech Recruitment', 'Boolean Search', 'Employer Branding', 'Candidate Experience'],
      minYearsExperience: 3,
      maxYearsExperience: 5,
      education: ['Bachelor in HR', 'Bachelor in Psychology', 'Bachelor in Business'],
      certifications: ['LinkedIn Certified Professional Recruiter', 'AIRS Certified Recruiter'],
    }),
    industry: 'Technology',
    level: 'mid',
    salary: 'SGD 5,500 - 8,000/month',
  },
  {
    title: 'Operations Manager',
    company: 'FedEx',
    location: 'Singapore (Changi)',
    description: 'Manage logistics operations and warehouse facilities. Optimize supply chain processes, manage teams, and ensure on-time delivery performance.',
    requirements: JSON.stringify({
      requiredSkills: ['Operations Management', 'Supply Chain', 'Warehouse Management', 'Team Leadership', 'Process Improvement'],
      preferredSkills: ['WMS', 'Lean Six Sigma', 'Inventory Management', 'KPI Management', 'Budget Management'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Supply Chain Management', 'Bachelor in Business', 'Bachelor in Engineering'],
      certifications: ['APICS CPIM', 'Six Sigma Black Belt', 'PMP'],
    }),
    industry: 'Logistics',
    level: 'senior',
    salary: 'SGD 6,500 - 9,500/month',
  },

  // Consulting & Professional Services
  {
    title: 'Management Consultant',
    company: 'McKinsey & Company',
    location: 'Singapore (Marina Bay Financial Centre)',
    description: 'Advise C-suite executives on strategic initiatives, organizational transformation, and growth strategies across industries in APAC region.',
    requirements: JSON.stringify({
      requiredSkills: ['Strategy Consulting', 'Problem Solving', 'Stakeholder Management', 'Presentation Skills', 'Financial Analysis'],
      preferredSkills: ['Change Management', 'Digital Transformation', 'Market Entry', 'M&A', 'Operational Excellence'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Bachelor from Top University', 'MBA from Top Business School', 'Master in Business'],
      certifications: [],
    }),
    industry: 'Consulting',
    level: 'mid',
    salary: 'SGD 9,000 - 15,000/month',
  },
  {
    title: 'Senior Data Analyst',
    company: 'Deloitte',
    location: 'Singapore (Raffles Place)',
    description: 'Deliver data-driven insights for consulting engagements. Build analytics solutions, create dashboards, and support decision-making for clients.',
    requirements: JSON.stringify({
      requiredSkills: ['Data Analysis', 'SQL', 'Python', 'Tableau', 'Excel', 'Data Visualization'],
      preferredSkills: ['Power BI', 'R', 'Statistics', 'ETL', 'Data Modeling', 'Business Intelligence'],
      minYearsExperience: 4,
      maxYearsExperience: 6,
      education: ['Bachelor in Data Science', 'Bachelor in Statistics', 'Bachelor in Economics'],
      certifications: ['Tableau Desktop Specialist', 'Microsoft Power BI', 'Google Data Analytics'],
    }),
    industry: 'Consulting',
    level: 'senior',
    salary: 'SGD 7,000 - 10,000/month',
  },
  {
    title: 'IT Audit Associate',
    company: 'PwC',
    location: 'Singapore (One Raffles Quay)',
    description: 'Conduct IT audits and assessments for financial services clients. Evaluate IT controls, cybersecurity posture, and regulatory compliance.',
    requirements: JSON.stringify({
      requiredSkills: ['IT Audit', 'Risk Assessment', 'IT Controls', 'Compliance', 'Cybersecurity'],
      preferredSkills: ['COBIT', 'ISO 27001', 'NIST Framework', 'Cloud Security', 'Data Privacy'],
      minYearsExperience: 2,
      maxYearsExperience: 4,
      education: ['Bachelor in IT', 'Bachelor in Computer Science', 'Bachelor in Accounting'],
      certifications: ['CISA', 'CISSP', 'CIA'],
    }),
    industry: 'Consulting',
    level: 'mid',
    salary: 'SGD 5,500 - 8,000/month',
  },

  // Hospitality & Retail
  {
    title: 'Hotel Revenue Manager',
    company: 'Marina Bay Sands',
    location: 'Singapore (Marina Bay)',
    description: 'Maximize hotel revenue through pricing strategies, demand forecasting, and channel management. Analyze market trends and optimize room inventory.',
    requirements: JSON.stringify({
      requiredSkills: ['Revenue Management', 'Pricing Strategy', 'Forecasting', 'PMS Systems', 'Data Analysis'],
      preferredSkills: ['Yield Management', 'Distribution Strategy', 'Market Segmentation', 'Excel Advanced'],
      minYearsExperience: 4,
      maxYearsExperience: 7,
      education: ['Bachelor in Hospitality Management', 'Bachelor in Business'],
      certifications: ['CRME', 'CHRM'],
    }),
    industry: 'Hospitality',
    level: 'senior',
    salary: 'SGD 6,000 - 9,000/month',
  },
  {
    title: 'Retail Store Manager',
    company: 'Uniqlo',
    location: 'Singapore (Orchard Road)',
    description: 'Lead flagship store operations, manage 30+ staff, drive sales performance, and ensure exceptional customer experience.',
    requirements: JSON.stringify({
      requiredSkills: ['Retail Management', 'Team Leadership', 'Visual Merchandising', 'Sales Management', 'Customer Service'],
      preferredSkills: ['Inventory Management', 'Staff Training', 'Budget Management', 'POS Systems'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Business', 'Diploma in Retail Management'],
      certifications: [],
    }),
    industry: 'Retail',
    level: 'senior',
    salary: 'SGD 4,500 - 6,500/month',
  },

  // Education & Training
  {
    title: 'Corporate Trainer',
    company: 'Singapore Polytechnic',
    location: 'Singapore (Dover)',
    description: 'Design and deliver professional development programs for adult learners. Facilitate workshops on soft skills, leadership, and digital literacy.',
    requirements: JSON.stringify({
      requiredSkills: ['Training & Development', 'Instructional Design', 'Facilitation', 'Curriculum Development', 'Adult Learning'],
      preferredSkills: ['E-Learning', 'LMS', 'Assessment Design', 'Training Needs Analysis'],
      minYearsExperience: 3,
      maxYearsExperience: 6,
      education: ['Bachelor in Education', 'Bachelor in HR', 'Master in Adult Education'],
      certifications: ['ACTA', 'DACE', 'IHRP-CP'],
    }),
    industry: 'Education',
    level: 'mid',
    salary: 'SGD 4,500 - 6,500/month',
  },
  {
    title: 'Learning & Development Manager',
    company: 'Singapore Airlines',
    location: 'Singapore (Airline House)',
    description: 'Lead L&D strategy for cabin crew and ground staff. Design training programs, manage training budgets, and measure learning effectiveness.',
    requirements: JSON.stringify({
      requiredSkills: ['Learning & Development', 'Training Strategy', 'Leadership Development', 'Program Management', 'Budget Management'],
      preferredSkills: ['Competency Framework', '70-20-10 Model', 'Kirkpatrick Evaluation', 'Talent Development'],
      minYearsExperience: 6,
      maxYearsExperience: 10,
      education: ['Bachelor in HR', 'Master in Education', 'MBA'],
      certifications: ['IHRP-MP', 'CIPD Level 7', 'ATD Master Trainer'],
    }),
    industry: 'Aviation',
    level: 'senior',
    salary: 'SGD 7,500 - 11,000/month',
  },

  // Legal & Compliance
  {
    title: 'Legal Counsel',
    company: 'Lazada',
    location: 'Singapore (Pioneer)',
    description: 'Provide legal support for e-commerce operations across Southeast Asia. Draft and negotiate contracts, advise on regulatory compliance, and manage disputes.',
    requirements: JSON.stringify({
      requiredSkills: ['Contract Law', 'Commercial Law', 'Legal Drafting', 'Negotiation', 'Regulatory Compliance'],
      preferredSkills: ['E-Commerce Law', 'Data Protection', 'IP Law', 'Consumer Protection'],
      minYearsExperience: 4,
      maxYearsExperience: 7,
      education: ['LLB', 'JD', 'LLM'],
      certifications: ['Qualified to practice law in Singapore'],
    }),
    industry: 'Technology',
    level: 'senior',
    salary: 'SGD 9,000 - 14,000/month',
  },

  // Supply Chain & Procurement
  {
    title: 'Supply Chain Analyst',
    company: 'P&G',
    location: 'Singapore (Alexandra)',
    description: 'Optimize supply chain operations through data analysis. Forecast demand, manage inventory levels, and identify cost reduction opportunities.',
    requirements: JSON.stringify({
      requiredSkills: ['Supply Chain Management', 'Demand Planning', 'Inventory Management', 'Excel', 'Data Analysis'],
      preferredSkills: ['SAP', 'SQL', 'Power BI', 'Forecasting Models', 'S&OP'],
      minYearsExperience: 2,
      maxYearsExperience: 4,
      education: ['Bachelor in Supply Chain', 'Bachelor in Business', 'Bachelor in Engineering'],
      certifications: ['APICS CSCP', 'CPIM'],
    }),
    industry: 'Manufacturing',
    level: 'mid',
    salary: 'SGD 4,500 - 6,500/month',
  },
  {
    title: 'Procurement Manager',
    company: 'Shell',
    location: 'Singapore (Bukom)',
    description: 'Lead procurement activities for oil & gas operations. Negotiate contracts with suppliers, manage vendor relationships, and drive cost savings.',
    requirements: JSON.stringify({
      requiredSkills: ['Procurement', 'Contract Negotiation', 'Supplier Management', 'Category Management', 'Cost Analysis'],
      preferredSkills: ['SAP Ariba', 'Strategic Sourcing', 'Risk Management', 'Tender Management'],
      minYearsExperience: 5,
      maxYearsExperience: 8,
      education: ['Bachelor in Business', 'Bachelor in Supply Chain', 'MBA'],
      certifications: ['CPSM', 'CSCP', 'CIPS Level 6'],
    }),
    industry: 'Energy',
    level: 'senior',
    salary: 'SGD 7,500 - 11,000/month',
  },

  // Architecture & Construction
  {
    title: 'Project Manager - Construction',
    company: 'Lendlease',
    location: 'Singapore (Jurong)',
    description: 'Manage large-scale construction projects from inception to completion. Coordinate contractors, manage budgets, and ensure timely delivery.',
    requirements: JSON.stringify({
      requiredSkills: ['Project Management', 'Construction Management', 'Budget Management', 'Contract Administration', 'Site Supervision'],
      preferredSkills: ['BIM', 'MS Project', 'Primavera', 'Quality Control', 'Safety Management'],
      minYearsExperience: 6,
      maxYearsExperience: 10,
      education: ['Bachelor in Civil Engineering', 'Bachelor in Construction Management'],
      certifications: ['PMP', 'Professional Engineer (Singapore)', 'BCA Green Mark Manager'],
    }),
    industry: 'Construction',
    level: 'senior',
    salary: 'SGD 7,000 - 11,000/month',
  },
];

async function main() {
  console.log('Starting database seed...');

  // Clear existing data
  await prisma.jobMatch.deleteMany();
  await prisma.job.deleteMany();
  await prisma.resume.deleteMany();

  console.log('Cleared existing data');

  // Create jobs
  for (const job of singaporeJobs) {
    await prisma.job.create({
      data: job,
    });
  }

  console.log(`✅ Successfully seeded ${singaporeJobs.length} Singapore PMET jobs`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
