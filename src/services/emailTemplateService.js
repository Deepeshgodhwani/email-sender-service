const fs = require('fs');
const path = require('path');

const FRONTEND_ROLES = new Set([
  'frontend developer',
  'ui developer',
  'ui engineer',
  'react.js developer',
  'react developer',
  'frontend engineer',
]);

const RESUME_PATHS = {
  frontend: path.resolve(__dirname, '../../attachments/Deepesh Godhwani Frontend Latest Resume.pdf'),
  fullStack: path.resolve(__dirname, '../../attachments/Deepesh Godhwani Full stack developer Latest Resume.pdf'),
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isFrontendRole(role) {
  return FRONTEND_ROLES.has(role.trim().toLowerCase());
}

function getResumeAttachment(profile) {
  const resumePath = RESUME_PATHS[profile];
  if (!fs.existsSync(resumePath)) {
    throw new Error(`Required ${profile} resume is missing from the attachments folder`);
  }
  return { filename: path.basename(resumePath), path: resumePath, contentType: 'application/pdf' };
}

function relocationSubject(role, isRemote) {
  return `${role} | 3+ YOE | Served Notice Period${isRemote ? '' : ' | Open to relocate'}`;
}

function createFrontendEmail(job, greeting, company) {
  const opening = `I'm reaching out for the ${escapeHtml(job.role)} opening${company}.`;
  return {
    subject: relocationSubject(job.role, job.isRemote),
    text: `${greeting}\n\nI'm reaching out for the ${job.role} opening${job.companyName ? ` at ${job.companyName}` : ''}.\n\nQuick snapshot:\n- 3+ years at Techolution building AI-powered web platforms with React.js, Next.js, and TypeScript\n- Engineered features across a micro-frontend architecture (Webpack Module Federation) hosting 10+ apps for enterprise clients, contributing to $1.4M+ revenue\n- Published an open-source React component in the @e-llm-studio/citation npm library; built streaming LLM chat UIs with citations and RBAC\n\nLogistics: Immediate joiner (relieved from Techolution, 10 July 2026)\n\nResume attached, happy to do a quick call this week.\n\nBest regards,\nDeepesh Godhwani\n+91 7806005311`,
    html: `<p>${greeting}</p><p>${opening}</p><p><strong>Quick snapshot:</strong></p><ul><li>3+ years at Techolution building AI-powered web platforms with <strong>React.js, Next.js, and TypeScript</strong></li><li>Engineered features across a micro-frontend architecture (Webpack Module Federation) hosting <strong>10+ apps</strong> for enterprise clients, contributing to <strong>$1.4M+ revenue</strong></li><li>Published an open-source React component in the <strong>@e-llm-studio/citation</strong> npm library; built streaming <strong>LLM chat UIs</strong> with citations and <strong>RBAC</strong></li></ul><p><strong>Logistics: Immediate joiner (relieved from Techolution, 10 July 2026)</strong></p><p>Resume attached, happy to do a quick call this week.</p><p>Best regards,<br>Deepesh Godhwani<br>+91 7806005311</p>`,
    attachments: [getResumeAttachment('frontend')],
  };
}

function createFullStackEmail(job, greeting, company) {
  const opening = `I'm applying for the <strong>${escapeHtml(job.role)}</strong> position${company}. I'm an immediate joiner, I have already served my notice period and can start right away.`;
  return {
    subject: relocationSubject(job.role, job.isRemote),
    text: `${greeting}\n\nI'm applying for the ${job.role} position${job.companyName ? ` at ${job.companyName}` : ''}. I'm an immediate joiner, I have already served my notice period and can start right away.\n\nA quick snapshot of my profile:\n\n- 3+ years of experience building scalable, AI-powered web applications at Techolution using React, Next.js, Node.js, and TypeScript\n- Developed an AI-driven book translation platform that cut translation time by 70-80% and client costs by over 70%\n- Engineered features across a micro-frontend architecture serving 4+ enterprise clients, contributing to $1.4M+ revenue\n- Strong across the full stack: REST/GraphQL APIs, WebSockets, MongoDB/PostgreSQL, Docker, Kubernetes, and CI/CD in production environments\n- Contributed to AI products showcased at Google Cloud Next 2023\n\nMy resume is attached. I'd welcome a quick call to discuss how I can contribute to your team.\n\nBest regards,\nDeepesh Godhwani\n(+91) 7806005311 | deepeshgodhwani28@gmail.com\nLinkedIn: https://www.linkedin.com/in/deepesh-godhwani/`,
    html: `<p>${greeting}</p><p>${opening}</p><p><strong>A quick snapshot of my profile:</strong></p><ul><li><strong>3+ years</strong> of experience building scalable, AI-powered web applications at Techolution using <strong>React, Next.js, Node.js,</strong> and <strong>TypeScript</strong></li><li>Developed an <strong>AI-driven book translation platform</strong> that cut translation time by <strong>70-80%</strong> and client costs by over <strong>70%</strong></li><li>Engineered features across a micro-frontend architecture serving <strong>4+ enterprise clients</strong>, contributing to <strong>$1.4M+ revenue</strong></li><li>Strong across the full stack: <strong>REST/GraphQL APIs, WebSockets, MongoDB/PostgreSQL, Docker, Kubernetes,</strong> and <strong>CI/CD</strong> in production environments</li><li>Contributed to AI products showcased at <strong>Google Cloud Next 2023</strong></li></ul><p>My resume is attached. I'd welcome a quick call to discuss how I can contribute to your team.</p><p>Best regards,<br>Deepesh Godhwani<br>(+91) 7806005311 | deepeshgodhwani28@gmail.com<br><a href="https://www.linkedin.com/in/deepesh-godhwani/">LinkedIn Profile</a></p>`,
    attachments: [getResumeAttachment('fullStack')],
  };
}

function buildJobApplicationEmail(job) {
  const greeting = job.recruiterName ? `Hi ${escapeHtml(job.recruiterName)},` : 'Hi,';
  const company = job.companyName ? ` at ${escapeHtml(job.companyName)}` : '';
  const resumeType = job.resumeType || (isFrontendRole(job.role) ? 'frontend' : 'fullStack');
  return resumeType === 'frontend'
    ? createFrontendEmail(job, greeting, company)
    : createFullStackEmail(job, greeting, company);
}

module.exports = { buildJobApplicationEmail, isFrontendRole };
