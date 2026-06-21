import type { Job, JobMatch, ParsedCV, CVHealthScore, Application } from "@/types";

export const DEMO_CV: ParsedCV = {
  full_name: "Alexandra Chen",
  email: "alex.chen@email.com",
  phone: "+44 7712 345678",
  location: "London, UK",
  summary:
    "Marketing professional with 6 years of experience across healthcare and digital sectors. Proven track record in content strategy, campaign management, and brand development for regulated industries.",
  education: [
    {
      institution: "University of Manchester",
      degree: "BSc Marketing",
      field: "Marketing with Digital Communications",
      start_date: "2014-09",
      end_date: "2017-06",
      grade: "2:1",
    },
    {
      institution: "CIM",
      degree: "Chartered Institute of Marketing Diploma",
      field: "Digital Marketing",
      start_date: "2019-01",
      end_date: "2019-12",
    },
  ],
  experience: [
    {
      company: "MedTech Solutions Ltd",
      title: "Senior Marketing Manager",
      location: "London",
      start_date: "2021-03",
      end_date: "",
      current: true,
      description:
        "Lead all digital marketing activity for a B2B healthcare technology company with £12m annual revenue.",
      achievements: [
        "Grew organic search traffic by 140% over 18 months through SEO-led content strategy",
        "Managed £280,000 annual marketing budget across paid search, social, and events",
        "Launched three product campaigns resulting in 32% increase in qualified pipeline",
        "Built and managed team of two junior marketers and agency relationships",
      ],
    },
    {
      company: "Wellbeing Partners",
      title: "Marketing Executive",
      location: "London",
      start_date: "2018-06",
      end_date: "2021-02",
      current: false,
      description:
        "Managed content, email, and social media for a mental health services provider serving NHS and private clients.",
      achievements: [
        "Increased email open rates from 18% to 34% through segmentation and personalisation",
        "Produced monthly content calendar covering blog, social, and newsletter",
        "Supported rebranding project that improved client acquisition by 22%",
      ],
    },
    {
      company: "PharmaComms Agency",
      title: "Marketing Coordinator",
      location: "Manchester",
      start_date: "2017-07",
      end_date: "2018-05",
      current: false,
      description:
        "Supported pharmaceutical marketing campaigns for regulated brands across print, digital, and events.",
      achievements: [
        "Coordinated 6 product launches with compliant materials across channels",
        "Managed event logistics for national medical conference (400+ delegates)",
      ],
    },
  ],
  skills: [
    "Digital Marketing",
    "Content Strategy",
    "SEO",
    "Email Marketing",
    "Paid Social",
    "Google Ads",
    "HubSpot",
    "Salesforce",
    "Healthcare Marketing",
    "B2B Marketing",
    "Team Management",
    "Budget Management",
    "Campaign Analytics",
    "Copywriting",
    "Brand Development",
  ],
  certifications: [
    "Google Analytics 4 Certified",
    "HubSpot Inbound Marketing",
    "CIM Diploma in Digital Marketing",
  ],
  languages: ["English (Native)", "Mandarin (Conversational)"],
  industry: "Healthcare / Digital Marketing",
  seniority: "Mid-Senior",
  notice_period: "1 month",
};

export const DEMO_HEALTH_SCORE: CVHealthScore = {
  overall: 74,
  breakdown: {
    ats_readability: 80,
    structure: 85,
    summary: 58,
    keywords: 72,
    achievements: 78,
    quantified_results: 68,
    role_clarity: 65,
    experience_relevance: 82,
    grammar: 90,
    career_progression: 76,
    length_formatting: 80,
    targeting: 55,
  },
  issues: [
    {
      id: "issue-1",
      category: "Professional Summary",
      problem: "Your summary is generic and does not state your strongest career value or target role.",
      severity: "high",
      why_it_matters:
        "Recruiters spend 6–8 seconds on an initial CV scan. A clear, targeted summary is often the deciding factor.",
      suggestion:
        "Rewrite your summary to name your specific expertise, your strongest result, and the type of role you are targeting.",
      rewrite:
        "Senior healthcare marketing professional with 6 years driving digital growth for regulated B2B and consumer health brands. Delivered 140% organic traffic growth at MedTech Solutions and managed £280,000 in annual campaign spend. Seeking a Head of Marketing or Marketing Director role in healthcare technology or pharmaceuticals.",
    },
    {
      id: "issue-2",
      category: "Role Targeting",
      problem: "Your CV does not clearly indicate what seniority level or role type you are targeting.",
      severity: "high",
      why_it_matters:
        "Without a clear target, your CV can be screened out by ATS systems that filter for specific titles.",
      suggestion:
        "Add a clear target role statement in your summary and ensure your most senior title is visible at the top.",
    },
    {
      id: "issue-3",
      category: "Keyword Relevance",
      problem: "Missing common marketing leadership keywords: go-to-market strategy, demand generation, marketing automation.",
      severity: "medium",
      why_it_matters:
        "ATS systems often eliminate CVs that are missing core role keywords before a human reviewer sees them.",
      suggestion:
        "Where truthfully applicable, incorporate go-to-market strategy, demand generation, and marketing automation naturally into your experience descriptions.",
    },
    {
      id: "issue-4",
      category: "Quantified Results",
      problem:
        "Some experience bullet points describe responsibilities rather than outcomes.",
      severity: "medium",
      why_it_matters:
        "Results-driven bullet points are 3x more likely to be noticed by hiring managers than responsibility-focused ones.",
      suggestion:
        "Review each bullet point and ask: what changed as a result of what I did? Where possible, add a measurable outcome.",
    },
    {
      id: "issue-5",
      category: "ATS Readability",
      problem: "Your CV may use formatting that some ATS systems cannot read correctly.",
      severity: "low",
      why_it_matters:
        "Complex tables, columns, or graphics can cause your information to be misread or lost by automated parsers.",
      suggestion:
        "Generate an ATS-clean version of your CV using a single-column layout with standard section headings.",
    },
  ],
};

export const DEMO_JOBS: Job[] = [
  {
    id: "job-001",
    title: "Healthcare Marketing Manager",
    employer: "Bupa UK",
    employer_logo: "",
    location: "London, UK",
    work_pattern: "hybrid",
    salary_min: 52000,
    salary_max: 62000,
    salary_currency: "GBP",
    salary_display: "£52,000 – £62,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
    source: "Bupa Careers",
    source_url: "https://careers.bupa.com",
    description:
      "We are looking for an experienced marketing manager to lead healthcare consumer campaigns across digital, social, and content channels. You will manage a team of three and report to the Head of Consumer Marketing.",
    requirements: [
      "5+ years marketing experience",
      "Healthcare or regulated industry background",
      "Budget management experience",
      "Team leadership",
      "Digital marketing proficiency",
    ],
    preferred: [
      "CIM qualification",
      "NHS or private health experience",
      "Salesforce or HubSpot",
      "Campaign attribution modelling",
    ],
    benefits: [
      "28 days holiday + bank holidays",
      "Bupa private healthcare",
      "Pension scheme",
      "Hybrid working",
    ],
    industry: "Healthcare",
    seniority: "Mid-Senior",
    easy_apply: false,
    direct_apply: false,
  },
  {
    id: "job-002",
    title: "Head of Digital Marketing",
    employer: "MedComm Digital",
    employer_logo: "",
    location: "Manchester, UK (Remote possible)",
    work_pattern: "remote",
    salary_min: 65000,
    salary_max: 78000,
    salary_currency: "GBP",
    salary_display: "£65,000 – £78,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
    source: "LinkedIn",
    source_url: "https://linkedin.com",
    description:
      "MedComm Digital is a rapidly growing healthcare communications agency. We need a Head of Digital to lead strategy across SEO, paid media, and content for a portfolio of pharmaceutical and medical device clients.",
    requirements: [
      "6+ years digital marketing",
      "Agency or healthcare background",
      "SEO expertise",
      "Paid media management",
      "Senior stakeholder management",
    ],
    preferred: [
      "Pharmaceutical marketing experience",
      "ABPI code knowledge",
      "Google Analytics 4",
      "P&L responsibility",
    ],
    benefits: [
      "Fully remote or Manchester office",
      "25 days holiday",
      "Performance bonus",
      "L&D budget £2,000/year",
    ],
    industry: "Healthcare Marketing Agency",
    seniority: "Senior",
    easy_apply: true,
    direct_apply: false,
  },
  {
    id: "job-003",
    title: "Senior Marketing Executive – NHS Digital",
    employer: "NHS England",
    employer_logo: "",
    location: "London / Leeds, UK",
    work_pattern: "hybrid",
    salary_min: 38000,
    salary_max: 44000,
    salary_currency: "GBP",
    salary_display: "£38,000 – £44,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    source: "NHS Jobs",
    source_url: "https://jobs.nhs.uk",
    description:
      "Join the NHS England digital transformation team to drive public awareness campaigns for digital health services. You will produce content, manage social channels, and measure campaign effectiveness.",
    requirements: [
      "3+ years marketing experience",
      "Content production skills",
      "Social media management",
      "NHS or public sector understanding",
      "Data and analytics literacy",
    ],
    preferred: [
      "Public health communications background",
      "Government digital services experience",
      "Understanding of health inequalities",
    ],
    benefits: [
      "NHS pension (employer 20.6%)",
      "27 days holiday",
      "Flexible working",
      "NHS discounts",
    ],
    industry: "Public Sector / Healthcare",
    seniority: "Mid",
    easy_apply: false,
    direct_apply: false,
  },
  {
    id: "job-004",
    title: "B2B Marketing Manager – HealthTech SaaS",
    employer: "Sano Health",
    employer_logo: "",
    location: "London, UK",
    work_pattern: "hybrid",
    salary_min: 55000,
    salary_max: 68000,
    salary_currency: "GBP",
    salary_display: "£55,000 – £68,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    source: "Indeed",
    source_url: "https://indeed.com",
    description:
      "Sano Health is a Series B digital health startup helping NHS trusts manage patient flow. We need an experienced B2B marketer to build our demand generation engine, manage HubSpot, and lead content strategy.",
    requirements: [
      "5+ years B2B marketing",
      "HubSpot or equivalent CRM",
      "Demand generation experience",
      "Healthcare technology knowledge",
      "Content strategy",
    ],
    preferred: [
      "SaaS marketing background",
      "ABM experience",
      "NHS or hospital procurement knowledge",
      "Marketing automation",
    ],
    benefits: [
      "Equity options",
      "Flexible hybrid",
      "£1,500 L&D budget",
      "Private health",
    ],
    industry: "HealthTech / SaaS",
    seniority: "Mid-Senior",
    easy_apply: true,
    direct_apply: false,
  },
  {
    id: "job-005",
    title: "Digital Marketing Specialist – Pharmaceutical",
    employer: "AstraZeneca",
    employer_logo: "",
    location: "Cambridge, UK",
    work_pattern: "hybrid",
    salary_min: 42000,
    salary_max: 52000,
    salary_currency: "GBP",
    salary_display: "£42,000 – £52,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    source: "AstraZeneca Careers",
    source_url: "https://careers.astrazeneca.com",
    description:
      "Support the global oncology marketing team in producing compliant digital campaigns for HCP (healthcare professional) audiences. Work with medical, legal, and regulatory to produce approved content.",
    requirements: [
      "3+ years digital marketing",
      "ABPI code awareness",
      "Email and CRM marketing",
      "Regulated content experience",
      "Analytical skills",
    ],
    preferred: [
      "Pharmaceutical or biotechnology background",
      "HCP marketing experience",
      "Veeva or pharma CRM platforms",
    ],
    benefits: ["Competitive salary", "AZ pension", "Bonus scheme", "On-site amenities"],
    industry: "Pharmaceuticals",
    seniority: "Mid",
    easy_apply: false,
    direct_apply: false,
  },
  {
    id: "job-006",
    title: "Content & SEO Manager",
    employer: "Vitality Health",
    employer_logo: "",
    location: "London, UK",
    work_pattern: "hybrid",
    salary_min: 45000,
    salary_max: 55000,
    salary_currency: "GBP",
    salary_display: "£45,000 – £55,000",
    employment_type: "Full-time",
    posted_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    source: "Vitality Careers",
    source_url: "https://careers.vitality.co.uk",
    description:
      "Lead Vitality's organic content strategy across health insurance and wellness product lines. You will own the editorial calendar, manage two content producers, and drive measurable SEO results.",
    requirements: [
      "4+ years content / SEO experience",
      "Proven organic traffic growth results",
      "CMS and SEO tool proficiency",
      "Team management",
      "Financial or insurance sector desirable",
    ],
    preferred: [
      "Health or wellness content background",
      "Ahrefs or SEMrush",
      "Video and multimedia content",
    ],
    benefits: ["Vitality membership", "Hybrid working", "Incentive programme"],
    industry: "Health Insurance",
    seniority: "Mid-Senior",
    easy_apply: false,
    direct_apply: false,
  },
];

export const DEMO_MATCHES: JobMatch[] = DEMO_JOBS.map((job, i) => {
  const scores = [91, 84, 68, 87, 72, 79];
  const score = scores[i] || 70;

  return {
    ...job,
    match_score: score,
    match_explanation: {
      strong_reasons:
        score >= 85
          ? [
              "Your healthcare marketing experience is a direct match for this role.",
              "Your B2B background and team management align well with the requirements.",
              "Your salary expectations fall within the published range.",
              "Your London-based hybrid preference matches the role's work pattern.",
            ]
          : score >= 75
          ? [
              "Your digital marketing and content skills are relevant.",
              "Your healthcare sector background is an advantage.",
              "The role location and work pattern match your preferences.",
            ]
          : [
              "You have core digital marketing skills relevant to this role.",
              "Your content and SEO experience applies here.",
            ],
      weak_areas:
        score >= 85
          ? [
              "Direct pharmaceutical agency experience is preferred but not essential.",
            ]
          : score >= 75
          ? [
              "Some preferred qualifications are not yet on your CV.",
              "This role is slightly below your target seniority level.",
            ]
          : [
              "This role requires specific sector experience not evidenced on your CV.",
              "The salary range is below your stated ideal.",
              "Several required skills are not clearly evidenced.",
            ],
      missing_requirements: score < 75 ? ["Direct sector experience", "Specific certifications listed as required"] : [],
      transferable_strengths: [
        "Regulated industry experience transfers across healthcare sectors",
        "Budget management and team leadership are directly applicable",
        "Your CIM qualification demonstrates formal marketing credibility",
      ],
      concerns:
        score < 70
          ? ["This role may be a stretch — consider enabling Show Stretch Roles."]
          : [],
      score_breakdown: {
        eligibility: Math.min(score + 5, 100),
        core_skills: score,
        experience: score - 3,
        seniority: score - 5,
        industry: score + 3,
        location: 95,
        salary: score - 8,
        keywords: score - 12,
      },
      keywords_matched: Math.round((score / 100) * 15),
      keywords_total: 15,
    },
  };
});

export const DEMO_APPLICATIONS: Partial<Application>[] = [
  {
    id: "app-001",
    job_id: "job-004",
    job: DEMO_JOBS[3],
    status: "submitted",
    match_score: 87,
    prepared_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    applied_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    follow_up_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    notes: "Applied via Indeed. Very strong match — highlighted MedTech experience prominently.",
    source_confirmed: true,
  },
  {
    id: "app-002",
    job_id: "job-001",
    job: DEMO_JOBS[0],
    status: "preparing",
    match_score: 91,
    prepared_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    notes: "Tailored CV ready. Need to complete cover letter.",
    source_confirmed: false,
  },
  {
    id: "app-003",
    job_id: "job-003",
    job: DEMO_JOBS[2],
    status: "saved",
    match_score: 68,
    notes: "Stretch role — worth considering if senior applications don't progress.",
    source_confirmed: false,
  },
];

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  saved: "Saved",
  preparing: "Preparing",
  ready: "Ready to Apply",
  submitted: "Submitted",
  user_confirmed: "Applied (Self-confirmed)",
  viewed: "Viewed by Employer",
  interview_requested: "Interview Requested",
  interview_scheduled: "Interview Scheduled",
  rejected: "Unsuccessful",
  offer: "Offer Received",
  withdrawn: "Withdrawn",
  archived: "Archived",
};

export const APPLICATION_STATUS_COLORS: Record<string, string> = {
  saved: "bg-sand text-charcoal",
  preparing: "bg-bronze/15 text-bronze",
  ready: "bg-olive/15 text-deep-olive",
  submitted: "bg-olive/20 text-deep-olive",
  user_confirmed: "bg-olive/20 text-deep-olive",
  viewed: "bg-blue-50 text-blue-700",
  interview_requested: "bg-purple-50 text-purple-700",
  interview_scheduled: "bg-purple-100 text-purple-800",
  rejected: "bg-red-50 text-red-600",
  offer: "bg-olive/30 text-deep-olive font-semibold",
  withdrawn: "bg-sand text-charcoal/50",
  archived: "bg-sand text-charcoal/40",
};
