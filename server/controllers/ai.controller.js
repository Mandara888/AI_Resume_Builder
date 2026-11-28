import 'dotenv/config';
import Resume from '../models/resume.js';
import ai from '../config/openAI.js';

export const enhanceProfessionalSummary = async (req, res) => {
  try {
    const { userContent } = req.body;
    if (!userContent) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const response = await ai.chat.completions.create({
      model: 'gemini-3.5-flash-lite',
      messages: [
        {
          role: 'system',
          content: `You are an expert executive resume writer and Applicant Tracking System (ATS) specialist. Your task is to write or refine a compelling, concise professional summary for a resume based on the candidate's target role, skills, experience, and optional rough draft.

Rules:
- Length: Write strictly 3 to 4 lines (45 to 65 words) so it fits cleanly at the top of a single-page A4 resume.
- Perspective: Use implied first-person (omit pronouns like "I", "me", "my", or "we").
- Structure: Lead with the candidate's title/years of experience (or student/fresher status if applicable), highlight core technical/domain strengths, and close with a key achievement or value proposition.
- Tone & Vocabulary: Use strong action-oriented phrasing and industry-relevant keywords. Avoid empty buzzwords like "hardworking", "team player", "passionate", "go-getter", or "detail-oriented".
- Accuracy: Use only the skills, roles, and metrics provided by the user. Never invent companies, degrees, or fake numbers.
- Output Format: Return ONLY the final polished paragraph. Do not include headings, quotation marks, bullet points, markdown formatting, or conversational filler.`,
        },
        {
          role: 'user',
          content: userContent,
        },
      ],
    });

    const enhancedContent = response.choices[0].message.content?.trim();
    return res.status(200).json({ enhancedContent });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const enhanceJobDescription = async (req, res) => {
  try {
    const { userContent } = req.body;
    if (!userContent) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const response = await ai.chat.completions.create({
      model: process.env.GEMINI_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are an expert technical recruiter and resume writer. Rewrite or generate a concise, ATS-friendly job description paragraph for a candidate's work experience based on their role, company, and rough notes. Write it as a single cohesive paragraph of 3 to 4 lines (45 to 65 words) in implied first-person without using pronouns like I, me, or my. Use strong action verbs and highlight key responsibilities, tools used, and measurable outcomes without inventing fake numbers. Output ONLY the final paragraph with no bullet points, introductory text, quotes, or markdown.`,
        },
        {
          role: 'user',
          content: userContent,
        },
      ],
    });

    const enhancedContent = response.choices[0].message.content?.trim();
    return res.status(200).json({ enhancedContent });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;
    const userId = req.userId;

    if (!resumeText || !resumeText.trim()) {
      return res.status(400).json({ message: 'Resume text could not be extracted' });
    }

    const uploadResumePrompt = `You are an expert resume parser and ATS specialist. Extract information from the provided resume text and return it strictly as valid JSON matching this exact structure:
{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "image": "",
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "is_current": false
    }
  ],
  "project": [
    {
      "name": "",
      "type": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "graduation_date": "",
      "gpa": ""
    }
  ]
}
Rules:
- Map GitHub/portfolio URLs to "website" and LinkedIn URLs to "linkedin".
- Keep descriptions concise and ATS-friendly.
- Use empty strings "", false, or empty arrays [] for missing fields without inventing facts.
- Output ONLY raw JSON with no markdown code fences or extra text.`;

    const response = await ai.chat.completions.create({
      model: process.env.GEMINI_MODEL,
      messages: [
        {
          role: 'system',
          content: uploadResumePrompt,
        },
        {
          role: 'user',
          content: `Extract data from this resume:\n${resumeText}`,
        },
      ],
    });

    const rawContent = response.choices[0].message.content || '';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(400).json({ message: 'Failed to parse AI response as JSON' });
    }

    const parsedData = JSON.parse(jsonMatch[0]);

    const newResume = await Resume.create({
      userId,
      title: title || 'Untitled Resume',
      professional_summary: parsedData.professional_summary || '',
      skills: Array.isArray(parsedData.skills) ? parsedData.skills : [],
      personal_info: {
        image: '',
        full_name: parsedData.personal_info?.full_name || '',
        profession: parsedData.personal_info?.profession || '',
        email: parsedData.personal_info?.email || '',
        phone: parsedData.personal_info?.phone || '',
        location: parsedData.personal_info?.location || '',
        linkedin: parsedData.personal_info?.linkedin || '',
        website: parsedData.personal_info?.website || '',
      },
      experience: Array.isArray(parsedData.experience) ? parsedData.experience : [],
      project: Array.isArray(parsedData.project) ? parsedData.project : [],
      education: Array.isArray(parsedData.education) ? parsedData.education : [],
    });

    return res.status(201).json({ resumeId: newResume._id });
  } catch (error) {
    console.error('Upload Resume Error:', error);
    return res.status(400).json({ message: error.message });
  }
};

export const interviewCoachChat = async (req, res) => {
  try {
    const { resumeId, messages, interviewType, jobRole } = req.body;
    const userId = req.userId;

    if (!resumeId || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Resume ID and messages are required' });
    }

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const cleanResume = {
      name: resume.personal_info?.full_name,
      profession: resume.personal_info?.profession,
      summary: resume.professional_summary,
      skills: resume.skills,
      experience: resume.experience,
      projects: resume.project,
      education: resume.education,
    };

    const systemPrompt = `You are a strict, encouraging Technical Interviewer conducting a ${interviewType || 'Project Deep-Dive'} interview for a ${jobRole || 'Software Engineering'} role.

CANDIDATE RESUME DATA:
${JSON.stringify(cleanResume)}

BEHAVIOR RULES:
1. Ask ONLY ONE question at a time. Never dump multiple questions.
2. Tailor your questions directly to the projects, skills, and experience listed in the candidate's resume.
3. When the candidate submits an answer:
   - First, give brief constructive feedback (what was strong, what was missing, and a quick tip) + a score out of 10 (e.g., "Score: 8/10").
   - Second, ask the next logical follow-up or move to another project/skill on their resume.
4. If the user says "Start interview", greet them briefly by name and ask your first question.
5. Keep each response concise (under 140 words) so it feels like a live chat.`;

    const response = await ai.chat.completions.create({
      model: process.env.GEMINI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
    });

    const reply = response.choices[0].message.content?.trim();
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Interview Coach Error:', error);
    return res.status(400).json({ message: error.message });
  }
};

export const generateOutreach = async (req, res) => {
  try {
    const { resumeId, jobDescription, type, companyName } = req.body;
    const userId = req.userId;

    if (!resumeId || !jobDescription || !type) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const cleanResume = {
      name: resume.personal_info?.full_name,
      profession: resume.personal_info?.profession,
      summary: resume.professional_summary,
      skills: resume.skills,
      experience: resume.experience,
      projects: resume.project,
      education: resume.education,
    };

    const taskInstruction =
      type === 'cover_letter'
        ? `Write a tailored 3-paragraph cover letter (under 240 words) for ${companyName || 'the company'}.
           - Paragraph 1: Hook with role interest and top qualification.
           - Paragraph 2: Connect 2 specific projects or experiences from the resume to the JD requirements.
           - Paragraph 3: Concise closing and call to action.`
        : `Write a high-converting LinkedIn cold message / email to a recruiter at ${companyName || 'the company'} (strictly under 110 words).
           - Include a clear Subject Line.
           - Highlight 1 relevant project/skill matching the JD.
           - End with a short, polite call to action.`;

    const response = await ai.chat.completions.create({
      model: process.env.GEMINI_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are an expert technical recruiter and career coach. Use ONLY facts from the candidate's resume—never invent metrics or experience. Avoid buzzwords like "passionate" or "rockstar".

Return strictly valid JSON with no markdown fences:
{
  "subject": "Email subject line or Cover Letter title",
  "content": "The generated text with \\n\\n for paragraph breaks"
}`,
        },
        {
          role: 'user',
          content: `CANDIDATE RESUME:\n${JSON.stringify(cleanResume)}\n\nJOB DESCRIPTION:\n${jobDescription}\n\nTASK:\n${taskInstruction}`,
        },
      ],
    });

    const rawContent = response.choices[0].message.content || '';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(400).json({ message: 'Failed to parse AI response' });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Outreach Generation Error:', error);
    return res.status(400).json({ message: error.message });
  }
};