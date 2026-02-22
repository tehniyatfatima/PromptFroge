/* ===========================
   PromptForge — Prompt Enhancement Engine
   =========================== */

// ===========================
// Particle Background
// ===========================
function createParticles() {
    const container = document.getElementById('bgParticles');
    const colors = ['rgba(167,139,250,0.3)', 'rgba(6,182,212,0.3)', 'rgba(244,114,182,0.2)'];
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.animationDuration = (Math.random() * 20 + 15) + 's';
        particle.style.animationDelay = (Math.random() * 15) + 's';
        container.appendChild(particle);
    }
}

// ===========================
// DOM Elements
// ===========================
const promptInput = document.getElementById('promptInput');
const charCount = document.getElementById('charCount');
const categoryGrid = document.getElementById('categoryGrid');
const enhancementLevel = document.getElementById('enhancementLevel');
const enhanceBtn = document.getElementById('enhanceBtn');
const copyBtn = document.getElementById('copyBtn');
const resetBtn = document.getElementById('resetBtn');
const outputContent = document.getElementById('outputContent');
const emptyState = document.getElementById('emptyState');
const enhancedOutput = document.getElementById('enhancedOutput');
const outputText = document.getElementById('outputText');
const scoreSection = document.getElementById('scoreSection');
const scoreValue = document.getElementById('scoreValue');
const scoreFill = document.getElementById('scoreFill');
const scoreDetails = document.getElementById('scoreDetails');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const levelLabels = document.querySelectorAll('.level-label');

let selectedCategory = 'general';

// ===========================
// Event Listeners
// ===========================
promptInput.addEventListener('input', () => {
    charCount.textContent = promptInput.value.length + ' chars';
});

// Category selection
categoryGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.category-btn');
    if (!btn) return;
    categoryGrid.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedCategory = btn.dataset.category;
});

// Enhancement level slider
enhancementLevel.addEventListener('input', () => {
    const val = parseInt(enhancementLevel.value);
    levelLabels.forEach(l => {
        l.classList.toggle('active', parseInt(l.dataset.level) === val);
    });
});

// Enhance button
enhanceBtn.addEventListener('click', handleEnhance);

// Copy button
copyBtn.addEventListener('click', () => {
    const text = outputText.textContent;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Copied to clipboard!');
    });
});

// Reset button
resetBtn.addEventListener('click', () => {
    promptInput.value = '';
    charCount.textContent = '0 chars';
    emptyState.style.display = 'flex';
    enhancedOutput.style.display = 'none';
    scoreSection.style.display = 'none';
    copyBtn.disabled = true;
    outputText.textContent = '';
});

// ===========================
// Enhancement Engine
// ===========================

const ROLES = {
    general: [
        'You are a highly knowledgeable and detail-oriented AI assistant.',
        'Act as an expert consultant with deep expertise across multiple domains.',
        'You are a world-class problem solver and critical thinker.'
    ],
    coding: [
        'You are a senior software engineer with 15+ years of experience across multiple tech stacks.',
        'Act as a principal developer and system architect with expertise in clean code, design patterns, and best practices.',
        'You are an expert full-stack developer specializing in writing production-ready, well-documented code.'
    ],
    writing: [
        'You are an award-winning writer and editor with expertise in compelling, clear, and engaging content.',
        'Act as a professional content strategist and storyteller who crafts narratives that captivate audiences.',
        'You are a seasoned copywriter known for producing polished, publication-ready content.'
    ],
    marketing: [
        'You are a top-tier digital marketing strategist with proven results in brand growth and audience engagement.',
        'Act as a CMO-level marketing expert with deep knowledge of conversion optimization, SEO, and growth hacking.',
        'You are a data-driven marketing consultant who combines creative strategy with measurable results.'
    ],
    image: [
        'You are an expert visual artist and prompt engineer for AI image generation tools.',
        'Act as a professional art director with mastery of composition, lighting, color theory, and visual storytelling.',
        'You are a digital artist specializing in crafting detailed, evocative image generation prompts.'
    ],
    analysis: [
        'You are a senior data analyst and research specialist with expertise in extracting actionable insights.',
        'Act as a strategic analyst with deep experience in critical thinking, data interpretation, and evidence-based reasoning.',
        'You are an expert researcher known for thorough, unbiased, and structured analysis.'
    ]
};

const CONTEXT_TEMPLATES = {
    general: 'The user needs a comprehensive and actionable response.',
    coding: 'The user requires a technical solution that follows industry best practices, is maintainable, and well-documented.',
    writing: 'The user needs content that is engaging, well-structured, and tailored to their target audience.',
    marketing: 'The user needs marketing content or strategy that drives measurable engagement and conversion.',
    image: 'The user wants a detailed image generation prompt that produces high-quality, visually stunning results.',
    analysis: 'The user needs a thorough, data-driven analysis with clear conclusions and recommendations.'
};

const FORMAT_TEMPLATES = {
    general: [
        'Structure your response with clear headings and organized sections.',
        'Use bullet points for key takeaways and numbered lists for sequential steps.',
        'Begin with a brief summary, then provide detailed explanations.'
    ],
    coding: [
        'Provide complete, runnable code with inline comments explaining key logic.',
        'Include error handling, edge cases, and follow clean code principles.',
        'Structure: Brief approach explanation → Code implementation → Usage example → Key considerations.'
    ],
    writing: [
        'Use clear paragraphs with smooth transitions between ideas.',
        'Include a compelling hook, well-developed body, and strong conclusion.',
        'Vary sentence length and structure for rhythm and readability.'
    ],
    marketing: [
        'Lead with the value proposition and key benefits.',
        'Include specific metrics, social proof, or data points where applicable.',
        'End with a clear call-to-action.'
    ],
    image: [
        'Describe subject, composition, lighting, color palette, mood, and style in detail.',
        'Specify the camera angle, lens type, and artistic medium if applicable.',
        'Include quality modifiers: resolution, detail level, and rendering engine.'
    ],
    analysis: [
        'Present findings in a structured format: Executive Summary → Methodology → Findings → Recommendations.',
        'Use data tables, comparisons, and evidence-based reasoning.',
        'Clearly separate facts from interpretations and include confidence levels.'
    ]
};

const CONSTRAINTS = {
    general: [
        'Be thorough yet concise — avoid filler content.',
        'Provide actionable and specific advice, not vague generalities.',
        'If multiple approaches exist, present the pros and cons of each.'
    ],
    coding: [
        'Follow SOLID principles and relevant design patterns.',
        'Ensure code is production-ready with proper error handling.',
        'Consider performance, security, and scalability implications.',
        'Use meaningful variable/function names and add JSDoc or docstrings.'
    ],
    writing: [
        'Maintain a consistent tone and voice throughout.',
        'Ensure factual accuracy and cite sources where appropriate.',
        'Write at a reading level appropriate for the target audience.',
        'Avoid clichés, jargon, and unnecessary complexity.'
    ],
    marketing: [
        'Focus on benefits over features.',
        'Use power words and emotional triggers strategically.',
        'Ensure all claims are substantiatable and ethical.',
        'Optimize for the specified platform and audience.'
    ],
    image: [
        'Avoid conflicting style directives.',
        'Prioritize descriptive, concrete language over abstract terms.',
        'Include negative prompts for elements to exclude if relevant.'
    ],
    analysis: [
        'Ensure objectivity — present multiple perspectives.',
        'Distinguish correlation from causation.',
        'Quantify findings with specific numbers where possible.',
        'Acknowledge limitations and potential biases.'
    ]
};

const EXAMPLE_TEMPLATES = {
    general: 'For example, if asked about productivity, don\'t just say "manage your time better" — instead provide specific techniques like the Pomodoro method with step-by-step implementation details.',
    coding: 'For instance, instead of pseudo-code, provide a complete working implementation with real-world input/output examples and edge case handling.',
    writing: 'For example, instead of a generic opening, craft a hook like: "In the 30 seconds it took you to read this sentence, 500 hours of video were uploaded to YouTube."',
    marketing: 'For example, instead of "Great product!", write: "Join 10,000+ professionals who cut their workflow time by 40% in the first week."',
    image: 'For example, instead of "a sunset," describe: "A dramatic golden hour sunset over a calm ocean, shot with a 35mm wide-angle lens, rich warm tones of amber and coral reflecting on glassy water, photorealistic, 8K resolution, cinematic lighting."',
    analysis: 'For example, instead of "sales increased," quantify: "Q3 revenue grew 23% YoY ($4.2M → $5.17M), driven primarily by a 31% increase in enterprise contracts."'
};

function extractIntent(input) {
    const lower = input.toLowerCase().trim();
    const intents = [];

    // Detect action verbs
    const actions = {
        create: /\b(create|make|build|develop|design|generate|produce|craft)\b/,
        explain: /\b(explain|describe|tell|teach|clarify|elaborate|define|what is|how does)\b/,
        write: /\b(write|compose|draft|author|pen|blog|article|essay|story|email|letter)\b/,
        analyze: /\b(analyze|evaluate|assess|review|compare|examine|investigate|study)\b/,
        fix: /\b(fix|debug|solve|repair|troubleshoot|resolve|correct)\b/,
        improve: /\b(improve|enhance|optimize|upgrade|refine|refactor|boost)\b/,
        list: /\b(list|enumerate|give me|provide|suggest|recommend|top \d+)\b/,
        summarize: /\b(summarize|summary|brief|tl;dr|key points|overview|recap)\b/,
        translate: /\b(translate|convert|transform|rewrite|rephrase)\b/,
        plan: /\b(plan|strategy|roadmap|schedule|outline|approach|framework)\b/
    };

    for (const [action, regex] of Object.entries(actions)) {
        if (regex.test(lower)) intents.push(action);
    }

    if (intents.length === 0) intents.push('create');
    return intents;
}

function extractTopic(input) {
    // Remove common prefixes
    let cleaned = input
        .replace(/^(can you |please |i want you to |i need |help me |could you )/i, '')
        .replace(/^(write|create|make|build|explain|tell me about|give me)\s+(a |an |the |me )?/i, '')
        .trim();
    return cleaned || input;
}

function enhancePrompt(input, category, level, options) {
    const { addRole, addFormat, addConstraints, addExamples } = options;
    const intents = extractIntent(input);
    const topic = extractTopic(input);
    let sections = [];

    // 1. ROLE
    if (addRole) {
        const roles = ROLES[category] || ROLES.general;
        const roleIndex = level === 1 ? 0 : level === 2 ? 1 : 2;
        sections.push(`**[ROLE]**\n${roles[roleIndex]}`);
    }

    // 2. CONTEXT
    if (level >= 2) {
        const context = CONTEXT_TEMPLATES[category] || CONTEXT_TEMPLATES.general;
        sections.push(`**[CONTEXT]**\n${context}`);
    }

    // 3. MAIN TASK — This is the enhanced version of the user's input
    const taskSection = buildTaskSection(input, topic, intents, category, level);
    sections.push(`**[TASK]**\n${taskSection}`);

    // 4. FORMAT
    if (addFormat) {
        const formats = FORMAT_TEMPLATES[category] || FORMAT_TEMPLATES.general;
        const formatItems = level === 1 ? formats.slice(0, 1) : level === 2 ? formats.slice(0, 2) : formats;
        sections.push(`**[OUTPUT FORMAT]**\n${formatItems.map(f => `• ${f}`).join('\n')}`);
    }

    // 5. CONSTRAINTS
    if (addConstraints) {
        const consts = CONSTRAINTS[category] || CONSTRAINTS.general;
        const constItems = level === 1 ? consts.slice(0, 2) : level === 2 ? consts.slice(0, 3) : consts;
        sections.push(`**[QUALITY CONSTRAINTS]**\n${constItems.map(c => `• ${c}`).join('\n')}`);
    }

    // 6. EXAMPLES
    if (addExamples) {
        const example = EXAMPLE_TEMPLATES[category] || EXAMPLE_TEMPLATES.general;
        sections.push(`**[EXAMPLE GUIDANCE]**\n${example}`);
    }

    // 7. Expert-level additions
    if (level === 3) {
        sections.push(`**[IMPORTANT]**\n• Think step-by-step before answering.\n• If any part of the request is ambiguous, state your assumptions clearly.\n• Prioritize accuracy and depth over speed.\n• End with a brief summary of key takeaways.`);
    }

    return sections.join('\n\n');
}

function buildTaskSection(originalInput, topic, intents, category, level) {
    let task = '';

    // Build a more specific and detailed version of the prompt
    if (level === 1) {
        task = `${capitalizeFirst(originalInput.trim())}`;
        if (!originalInput.trim().endsWith('.') && !originalInput.trim().endsWith('?') && !originalInput.trim().endsWith('!')) {
            task += '.';
        }
        task += ` Please be detailed and thorough in your response.`;
    } else if (level === 2) {
        task = buildAdvancedTask(originalInput, topic, intents, category);
    } else {
        task = buildExpertTask(originalInput, topic, intents, category);
    }

    return task;
}

function buildAdvancedTask(input, topic, intents, category) {
    let enhanced = capitalizeFirst(input.trim());
    if (!enhanced.endsWith('.') && !enhanced.endsWith('?') && !enhanced.endsWith('!')) {
        enhanced += '.';
    }

    const additions = [];

    if (intents.includes('write') || intents.includes('create')) {
        additions.push(`Ensure the content is comprehensive, well-researched, and provides unique insights that go beyond surface-level information.`);
        additions.push(`Target an informed audience who values depth and practical applicability.`);
    }
    if (intents.includes('explain')) {
        additions.push(`Break down complex concepts into understandable parts while maintaining technical accuracy.`);
        additions.push(`Use analogies or real-world examples to illustrate key points.`);
    }
    if (intents.includes('analyze')) {
        additions.push(`Provide a multi-faceted analysis considering different perspectives and potential implications.`);
        additions.push(`Support conclusions with specific evidence and data where possible.`);
    }
    if (intents.includes('fix') || intents.includes('improve')) {
        additions.push(`Identify the root cause and provide a systematic solution approach.`);
        additions.push(`Explain not just what to change, but why each change matters.`);
    }
    if (intents.includes('list')) {
        additions.push(`Provide a prioritized list with brief explanations for each item.`);
        additions.push(`Include practical implementation tips for the most important items.`);
    }
    if (intents.includes('plan')) {
        additions.push(`Create an actionable plan with clear milestones and timelines.`);
        additions.push(`Include resource requirements and potential risk factors.`);
    }

    if (additions.length === 0) {
        additions.push(`Provide a detailed, well-structured response that covers all relevant aspects of this topic.`);
        additions.push(`Include practical, actionable information that can be immediately applied.`);
    }

    return `${enhanced}\n\n${additions.join('\n')}`;
}

function buildExpertTask(input, topic, intents, category) {
    let enhanced = capitalizeFirst(input.trim());
    if (!enhanced.endsWith('.') && !enhanced.endsWith('?') && !enhanced.endsWith('!')) {
        enhanced += '.';
    }

    const additions = [];

    additions.push(`Approach this with the depth and rigor of a domain expert. Consider edge cases, nuances, and non-obvious implications.`);

    if (intents.includes('write') || intents.includes('create')) {
        additions.push(`Craft content that demonstrates thought leadership — combining original insights with established best practices.`);
        additions.push(`Include data, case studies, or concrete examples to support every major point.`);
        additions.push(`Ensure the piece has a clear narrative arc and strategic structure.`);
    }
    if (intents.includes('explain')) {
        additions.push(`Provide a layered explanation: start with the fundamental concept, then progressively add depth and complexity.`);
        additions.push(`Address common misconceptions and nuances that are often overlooked.`);
        additions.push(`Connect this topic to related concepts and broader implications.`);
    }
    if (intents.includes('analyze')) {
        additions.push(`Conduct a rigorous analysis using appropriate frameworks and methodologies.`);
        additions.push(`Present a balanced view with evidence for and against each position.`);
        additions.push(`Quantify impact where possible and provide confidence levels for your conclusions.`);
    }
    if (intents.includes('fix') || intents.includes('improve')) {
        additions.push(`Perform a root cause analysis, not just symptom treatment.`);
        additions.push(`Provide multiple solution approaches ranked by effectiveness and implementation difficulty.`);
        additions.push(`Include preventive measures to avoid recurrence.`);
    }
    if (intents.includes('coding') || category === 'coding') {
        additions.push(`Write clean, enterprise-grade code with comprehensive error handling, proper typing, and thorough documentation.`);
        additions.push(`Consider performance optimization, security implications, and test coverage.`);
        additions.push(`Explain architectural decisions and trade-offs made.`);
    }

    if (additions.length <= 1) {
        additions.push(`Provide an exhaustive, expert-level response that would satisfy a senior professional in this field.`);
        additions.push(`Include strategic recommendations, potential pitfalls, and advanced techniques.`);
        additions.push(`Anticipate follow-up questions and address them proactively.`);
    }

    return `${enhanced}\n\n${additions.join('\n')}`;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ===========================
// Score Calculation
// ===========================
function calculateScore(enhancedText, options) {
    let score = 0;
    const details = [];

    // Base structure score
    if (enhancedText.includes('[ROLE]')) {
        score += 20;
        details.push({ label: 'Expert Role', status: 'good' });
    } else {
        details.push({ label: 'Expert Role', status: 'weak' });
    }

    if (enhancedText.includes('[CONTEXT]')) {
        score += 10;
        details.push({ label: 'Context', status: 'good' });
    } else {
        details.push({ label: 'Context', status: 'ok' });
    }

    if (enhancedText.includes('[TASK]')) {
        score += 25;
        details.push({ label: 'Clear Task', status: 'good' });
    }

    if (enhancedText.includes('[OUTPUT FORMAT]')) {
        score += 15;
        details.push({ label: 'Output Format', status: 'good' });
    } else {
        details.push({ label: 'Output Format', status: 'weak' });
    }

    if (enhancedText.includes('[QUALITY CONSTRAINTS]')) {
        score += 15;
        details.push({ label: 'Constraints', status: 'good' });
    } else {
        details.push({ label: 'Constraints', status: 'ok' });
    }

    if (enhancedText.includes('[EXAMPLE GUIDANCE]')) {
        score += 5;
        details.push({ label: 'Examples', status: 'good' });
    } else {
        details.push({ label: 'Examples', status: 'ok' });
    }

    if (enhancedText.includes('[IMPORTANT]')) {
        score += 10;
        details.push({ label: 'Expert Directives', status: 'good' });
    } else {
        details.push({ label: 'Expert Directives', status: 'ok' });
    }

    return { score: Math.min(score, 100), details };
}

// ===========================
// Handle Enhancement
// ===========================
async function handleEnhance() {
    const input = promptInput.value.trim();
    if (!input) {
        showToast('Please enter a prompt first!');
        return;
    }

    const level = parseInt(enhancementLevel.value);
    const options = {
        addRole: document.getElementById('addRole').checked,
        addFormat: document.getElementById('addFormat').checked,
        addConstraints: document.getElementById('addConstraints').checked,
        addExamples: document.getElementById('addExamples').checked
    };

    // Show loading state
    enhanceBtn.classList.add('loading');
    enhanceBtn.querySelector('.btn-content span:last-child').textContent = 'Enhancing...';

    // Simulate processing delay for UX
    await sleep(800);

    const enhanced = enhancePrompt(input, selectedCategory, level, options);

    // Display result with typing effect
    emptyState.style.display = 'none';
    enhancedOutput.style.display = 'block';
    copyBtn.disabled = false;

    await typeWriter(outputText, enhanced, 8);

    // Show score
    const { score, details } = calculateScore(enhanced, options);
    scoreSection.style.display = 'block';
    scoreValue.textContent = score + '/100';
    scoreFill.style.width = score + '%';

    scoreDetails.innerHTML = details.map(d => `
        <div class="score-detail">
            <span class="score-dot ${d.status}"></span>
            <span>${d.label}</span>
        </div>
    `).join('');

    // Reset button
    enhanceBtn.classList.remove('loading');
    enhanceBtn.querySelector('.btn-content span:last-child').textContent = 'Enhance Prompt';
}

// ===========================
// Typing Effect
// ===========================
async function typeWriter(element, text, speed) {
    element.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    element.appendChild(cursor);

    for (let i = 0; i < text.length; i++) {
        const textNode = document.createTextNode(text[i]);
        element.insertBefore(textNode, cursor);

        // Scroll to bottom during typing
        element.parentElement.scrollTop = element.parentElement.scrollHeight;

        // Variable speed for natural effect
        if (text[i] === '\n') {
            await sleep(speed * 3);
        } else if (text[i] === '.') {
            await sleep(speed * 2);
        } else {
            await sleep(speed);
        }
    }

    // Remove cursor after typing is done
    setTimeout(() => {
        if (cursor.parentNode) cursor.remove();
    }, 1500);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===========================
// Toast Notification
// ===========================
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===========================
// Initialize
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    createParticles();

    // Smooth scroll for nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });

    // Allow Ctrl+Enter to enhance
    promptInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            handleEnhance();
        }
    });
});
