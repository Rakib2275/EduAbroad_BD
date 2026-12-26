import { DegreeLevel } from '@prisma/client';
import { env } from '../config/env';

export interface ExtractedProgramData {
  name: string;
  degreeLevel: DegreeLevel;
  subjectArea: string;
  durationMonths: number;
  tuitionFeeUsd: number;
  intakes: string[];
  scholarshipInfo?: string;
  minCgpa?: number;
  cgpaScale?: number;
  minIeltsOverall?: number;
  minToefl?: number;
  minPte?: number;
  minDuolingo?: number;
  moiAccepted?: boolean;
  maxStudyGapYears?: number;
  requiredDocuments?: string[];
  additionalNotes?: string;
}

export interface ExtractedWebsiteData {
  universityDescription?: string | null;
  programs: ExtractedProgramData[];
}
const AUTO_BADGE_NOTE =
  'Auto-extracted from official website — please verify before applying.';

async function fetchMarkdownViaJina(url: string, timeoutMs = 12000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const cleanUrl = url.startsWith('http') ? url : `https://${url}`;
    const res = await fetch(`https://r.jina.ai/${cleanUrl}`, {
      signal: controller.signal,
      headers: { Accept: 'text/plain' },
    });
    if (res.ok) {
      return await res.text();
    }
  } catch {
    // Fall back to direct fetch below
  } finally {
    clearTimeout(timer);
  }

  const directController = new AbortController();
  const directTimer = setTimeout(() => directController.abort(), timeoutMs);
  try {
    const cleanUrl = url.startsWith('http') ? url : `https://${url}`;
    const res = await fetch(cleanUrl, {
      signal: directController.signal,
      headers: { 'User-Agent': 'EduAbroadBD-Bot/1.0' },
    });
    if (!res.ok) return '';
    const html = await res.text();
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  } catch {
    return '';
  } finally {
    clearTimeout(directTimer);
  }
}

function findRelevantSubpageUrls(markdown: string, baseUrl: string): string[] {
  let baseDomain = '';
  try {
    baseDomain = new URL(baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`)
      .hostname.replace(/^www\./, '');
  } catch {
    return [];
  }

  const linkRegex = /https?:\/\/[^\s)"'<>]+/gi;
  const matches = markdown.match(linkRegex) ?? [];
  const tuitionKeywords = ['tuition', 'fee', 'fees', 'cost', 'financial'];
  const programKeywords = ['admission', 'program', 'course', 'degree', 'international', 'study', 'requirement'];
  const tuitionPicked: string[] = [];
  const programPicked: string[] = [];

  for (const raw of matches) {
    const clean = raw.replace(/[.,;]+$/, '');
    try {
      const parsed = new URL(clean);
      const host = parsed.hostname.replace(/^www\./, '');
      if (host !== baseDomain) continue;
      const lower = parsed.pathname.toLowerCase();
      if (lower.endsWith('.pdf')) continue;

      if (tuitionKeywords.some((kw) => lower.includes(kw)) && !tuitionPicked.includes(clean)) {
        tuitionPicked.push(clean);
      } else if (programKeywords.some((kw) => lower.includes(kw)) && !programPicked.includes(clean)) {
        programPicked.push(clean);
      }
      if (tuitionPicked.length >= 2 && programPicked.length >= 2) break;
    } catch {
      // Ignore invalid URLs
    }
  }
  return [...tuitionPicked.slice(0, 2), ...programPicked.slice(0, 2)];
}

function normalizeDegree(val?: string): DegreeLevel {
  const lower = (val ?? '').toLowerCase();
  if (lower.includes('phd') || lower.includes('doc')) return DegreeLevel.PHD;
  if (lower.includes('diploma') || lower.includes('assoc')) return DegreeLevel.DIPLOMA;
  if (
    lower.includes('bach') ||
    lower.includes('undergrad') ||
    lower.includes('bsc') ||
    lower === 'bs' ||
    lower === 'ba'
  ) {
    return DegreeLevel.BACHELOR;
  }
  return DegreeLevel.MASTER;
}

async function extractWithGemini(
  universityName: string,
  siteText: string
): Promise<ExtractedWebsiteData | null> {
  if (!env.GEMINI_API_KEY) return null;

  const prompt = `You are an academic data extractor. Given official website text (including tuition and admissions pages) for "${universityName}", extract:
1) "universityDescription": A concise, factual 2-3 sentence About/Overview description of the university based strictly on the website text (or null if unclear).
2) Up to 10 key real degree programs and entry requirements that appear in the text.
3) Annual tuition fee in USD (if listed in another currency like CAD/GBP/EUR/AUD, convert approximately to USD; if per-credit is given, estimate annual 24-30 credits; if general undergraduate/graduate tuition is given on the page, apply it to the matching programs).
Do NOT invent fake numbers if no fee or score is mentioned at all—use null.

Return JSON with this exact shape:
{
  "universityDescription": "string | null",
  "universityTuitionMinUsd": number | null,
  "universityTuitionMaxUsd": number | null,
  "programs": [
    {
      "name": "string (e.g. MSc in Computer Science)",
      "degreeLevel": "BACHELOR | MASTER | PHD | DIPLOMA",
      "subjectArea": "string (e.g. Computer Science)",
      "durationMonths": number | null,
      "tuitionFeeUsd": number | null,
      "intakes": ["September", "January"],
      "scholarshipInfo": "string | null",
      "minCgpa": number | null,
      "cgpaScale": number | null,
      "minIeltsOverall": number | null,
      "minToefl": number | null,
      "moiAccepted": boolean,
      "maxStudyGapYears": number | null,
      "requiredDocuments": ["Transcript", "Passport"]
    }
  ]
}

Website text:
${siteText.slice(0, 16000)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      }
    ).finally(() => clearTimeout(timer));
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const cleanJson = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(cleanJson) as {
      universityDescription?: string | null;
      universityTuitionMinUsd?: number | null;
      universityTuitionMaxUsd?: number | null;
      programs?: Array<Record<string, unknown>>;
    };
    if (!Array.isArray(parsed.programs)) return null;

    const fallbackTuition =
      parsed.universityTuitionMinUsd != null ? Number(parsed.universityTuitionMinUsd) : 0;

    const programs = parsed.programs
      .filter((p) => typeof p.name === 'string' && p.name.trim().length > 2)
      .slice(0, 12)
      .map((p) => {
        const degreeLevel = normalizeDegree(String(p.degreeLevel ?? 'MASTER'));
        const defaultDur =
          degreeLevel === DegreeLevel.BACHELOR ? 48 : degreeLevel === DegreeLevel.PHD ? 36 : 24;
        return {
          name: String(p.name).trim(),
          degreeLevel,
          subjectArea: String(p.subjectArea || 'General').trim(),
          durationMonths: Number(p.durationMonths) || defaultDur,
          tuitionFeeUsd: Number(p.tuitionFeeUsd) || fallbackTuition || 0,
          intakes:
            Array.isArray(p.intakes) && p.intakes.length > 0
              ? p.intakes.map(String)
              : ['September', 'January'],
          ...(p.scholarshipInfo ? { scholarshipInfo: String(p.scholarshipInfo) } : {}),
          ...(p.minCgpa != null ? { minCgpa: Number(p.minCgpa) } : {}),
          cgpaScale: Number(p.cgpaScale) || 4.0,
          ...(p.minIeltsOverall != null ? { minIeltsOverall: Number(p.minIeltsOverall) } : {}),
          ...(p.minToefl != null ? { minToefl: Number(p.minToefl) } : {}),
          moiAccepted: Boolean(p.moiAccepted),
          ...(p.maxStudyGapYears != null
            ? { maxStudyGapYears: Number(p.maxStudyGapYears) }
            : {}),
          requiredDocuments: Array.isArray(p.requiredDocuments)
            ? p.requiredDocuments.map(String)
            : [],
          additionalNotes: AUTO_BADGE_NOTE,
        };
      });

    return {
      universityDescription:
        typeof parsed.universityDescription === 'string'
          ? parsed.universityDescription.trim()
          : null,
      programs,
    };
  } catch {
    return null;
  }
}

async function extractWithOpenAI(
  universityName: string,
  siteText: string
): Promise<ExtractedProgramData[] | null> {
  if (!env.OPENAI_API_KEY) return null;

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.1,
        messages: [
          {
            role: 'system',
            content:
              'Extract real degree programs and entry requirements from university website text into JSON { "programs": [...] }. Never invent fake numbers; use null when absent.',
          },
          {
            role: 'user',
            content: `University: ${universityName}\n\n${siteText.slice(0, 16000)}`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as { programs?: Array<Record<string, unknown>> };
    if (!Array.isArray(parsed.programs)) return null;

    return parsed.programs
      .filter((p) => typeof p.name === 'string' && p.name.trim().length > 2)
      .slice(0, 12)
      .map((p) => {
        const degreeLevel = normalizeDegree(String(p.degreeLevel ?? 'MASTER'));
        const defaultDur =
          degreeLevel === DegreeLevel.BACHELOR ? 48 : degreeLevel === DegreeLevel.PHD ? 36 : 24;
        return {
          name: String(p.name).trim(),
          degreeLevel,
          subjectArea: String(p.subjectArea || 'General').trim(),
          durationMonths: Number(p.durationMonths) || defaultDur,
          tuitionFeeUsd: Number(p.tuitionFeeUsd) || 0,
          intakes:
            Array.isArray(p.intakes) && p.intakes.length > 0
              ? p.intakes.map(String)
              : ['September', 'January'],
          ...(p.minCgpa != null ? { minCgpa: Number(p.minCgpa) } : {}),
          cgpaScale: Number(p.cgpaScale) || 4.0,
          ...(p.minIeltsOverall != null ? { minIeltsOverall: Number(p.minIeltsOverall) } : {}),
          ...(p.minToefl != null ? { minToefl: Number(p.minToefl) } : {}),
          moiAccepted: Boolean(p.moiAccepted),
          requiredDocuments: Array.isArray(p.requiredDocuments)
            ? p.requiredDocuments.map(String)
            : [],
          additionalNotes: AUTO_BADGE_NOTE,
        };
      });
  } catch {
    return null;
  }
}

function extractHeuristicFromMarkdown(siteText: string): ExtractedProgramData[] {
  const ieltsMatch = siteText.match(/IELTS[^\d]{0,15}(\d(?:\.\d)?)/i);
  const toeflMatch = siteText.match(/TOEFL[^\d]{0,15}(\d{2,3})/i);
  const gpaMatch = siteText.match(/(?:CGPA|GPA)[^\d]{0,15}(\d(?:\.\d{1,2})?)/i);
  const tuitionMatch = siteText.match(/\$\s?(\d{1,3}(?:,\d{3})+)/);

  const minIeltsOverall = ieltsMatch ? Number.parseFloat(ieltsMatch[1]) : undefined;
  const minToefl = toeflMatch ? Number.parseInt(toeflMatch[1], 10) : undefined;
  const minCgpa = gpaMatch ? Number.parseFloat(gpaMatch[1]) : undefined;
  const tuitionFeeUsd = tuitionMatch
    ? Number.parseInt(tuitionMatch[1].replace(/,/g, ''), 10)
    : 0;
  const moiAccepted = /medium of instruction|moi accepted/i.test(siteText);

  const programRegex =
    /\b((?:Bachelor|Master|B\.?Sc|M\.?Sc|B\.?A|M\.?A|B\.?Eng|M\.?Eng|MBA|Ph\.?D|Doctorate)\s+(?:of|in)\s+[A-Za-z0-9 &,/-]{3,55})/gi;
  const foundNames = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = programRegex.exec(siteText)) !== null) {
    const clean = match[1].replace(/\s+/g, ' ').trim();
    if (clean.length >= 8 && clean.length <= 70) {
      foundNames.add(clean);
      if (foundNames.size >= 8) break;
    }
  }

  return Array.from(foundNames).map((name) => {
    const degreeLevel = normalizeDegree(name);
    const defaultDur =
      degreeLevel === DegreeLevel.BACHELOR ? 48 : degreeLevel === DegreeLevel.PHD ? 36 : 24;
    return {
      name,
      degreeLevel,
      subjectArea: name.replace(/^.*?\b(?:of|in)\s+/i, '').trim() || 'General',
      durationMonths: defaultDur,
      tuitionFeeUsd,
      intakes: ['September', 'January'],
      ...(minCgpa !== undefined && minCgpa <= 4.5 && { minCgpa }),
      cgpaScale: 4.0,
      ...(minIeltsOverall !== undefined &&
        minIeltsOverall >= 4 &&
        minIeltsOverall <= 9 && { minIeltsOverall }),
      ...(minToefl !== undefined && minToefl >= 40 && minToefl <= 120 && { minToefl }),
      moiAccepted,
      additionalNotes: AUTO_BADGE_NOTE,
    };
  });
}

export async function extractProgramsFromWebsite(
  universityName: string,
  websiteUrl: string
): Promise<ExtractedWebsiteData> {
  const homeMarkdown = await fetchMarkdownViaJina(websiteUrl);
  if (!homeMarkdown) {
    return { programs: [] };
  }

  const lowerHome = homeMarkdown.toLowerCase();
  if (
    lowerHome.includes('robot challenge') ||
    lowerHome.includes('sgcaptcha') ||
    lowerHome.includes('verify you are human') ||
    (lowerHome.includes('just a moment') && homeMarkdown.length < 1500)
  ) {
    return { programs: [] };
  }

  const subpages = findRelevantSubpageUrls(homeMarkdown, websiteUrl);
  const subMarkdowns = await Promise.all(
    subpages.map((u) => fetchMarkdownViaJina(u, 9000))
  );

  const combinedText = [homeMarkdown, ...subMarkdowns].filter(Boolean).join('\n\n---\n\n');

  const geminiResult = await extractWithGemini(universityName, combinedText);
  if (geminiResult && (geminiResult.programs.length > 0 || geminiResult.universityDescription)) {
    return geminiResult;
  }

  const openAiResult = await extractWithOpenAI(universityName, combinedText);
  if (openAiResult && openAiResult.length > 0) {
    return { programs: openAiResult };
  }

  return { programs: extractHeuristicFromMarkdown(combinedText) };
}
