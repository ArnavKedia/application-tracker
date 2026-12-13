// Sample applications for demos and screenshots. Dates are relative to today
// so the "Due in 2 days" and "Overdue" badges always show up.
const day = (offset) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
};

export function buildSampleApplications() {
  return [
    {
      company: 'Zoho',
      role: 'Software Developer Intern',
      status: 'Applied',
      appliedDate: day(-2),
      deadline: day(2),
      link: 'https://example.com/careers/zoho-sde-intern',
      notes: 'Applied through the campus portal. Revise OOP and SQL basics.',
    },
    {
      company: 'Freshworks',
      role: 'SDE Intern',
      status: 'OA',
      appliedDate: day(-6),
      deadline: day(1),
      link: 'https://example.com/careers/freshworks-sde-intern',
      notes: 'Online assessment: 2 coding questions and 20 MCQs.',
    },
    {
      company: 'Razorpay',
      role: 'Backend Engineering Intern',
      status: 'Interview',
      appliedDate: day(-14),
      deadline: day(4),
      link: 'https://example.com/careers/razorpay-backend-intern',
      notes: 'Technical round scheduled. Prepare REST API design and MongoDB indexing.',
    },
    {
      company: 'Postman',
      role: 'Full Stack Intern',
      status: 'Applied',
      appliedDate: day(-3),
      deadline: day(-1),
      link: 'https://example.com/careers/postman-fullstack-intern',
      notes: 'Deadline passed. Check whether late applications are accepted.',
    },
    {
      company: 'Swiggy',
      role: 'Data Science Intern',
      status: 'Rejected',
      appliedDate: day(-20),
      deadline: null,
      link: '',
      notes: 'Rejected after the resume screen.',
    },
    {
      company: 'Atlassian',
      role: 'Software Engineer Intern',
      status: 'Offer',
      appliedDate: day(-30),
      deadline: day(10),
      link: 'https://example.com/careers/atlassian-swe-intern',
      notes: 'Offer received. Reply before the deadline.',
    },
    {
      company: 'Juspay',
      role: 'Frontend Developer Intern',
      status: 'Applied',
      appliedDate: day(-1),
      deadline: null,
      link: 'https://example.com/careers/juspay-frontend-intern',
      notes: '',
    },
    {
      company: 'PhonePe',
      role: 'Machine Learning Intern',
      status: 'OA',
      appliedDate: day(-8),
      deadline: day(-3),
      link: 'https://example.com/careers/phonepe-ml-intern',
      notes: 'Assessment link expired. Email the recruiter.',
    },
    {
      company: 'Microsoft',
      role: 'Software Engineering Intern',
      status: 'Rejected',
      appliedDate: day(-25),
      deadline: null,
      link: '',
      notes: '',
    },
    {
      company: 'Nutanix',
      role: 'Software Intern',
      status: 'Applied',
      appliedDate: day(-5),
      deadline: day(9),
      link: 'https://example.com/careers/nutanix-software-intern',
      notes: 'Referral from a senior. Follow up next week.',
    },
  ];
}
