export type PortalReference = {
  id: string;
  type: string;
  title: string;
  preview: string;
  content: string;
  highlightedQuality?: string;
};

export type PortalAssignment = {
  id: number;
  title: string;
  difficulty: string;
  effort: string;
  brief: string;
  prompt: string;
  answer: string;
  unlockedWord: string;
  successTitle: string;
  successText: string;
  hints: string[];
  references: PortalReference[];
  stages?: string[];
  correctStages?: string[];
};

export type HeroEvidence = {
  id: string;
  category: string;
  title: string;
  snippet: string;
  detail: string;
};

export type MacroValue = {
  id: string;
  title: string;
  summary: string;
  items: string[];
  href: string;
};

export const heroEvidence: HeroEvidence[] = [
  {
    id: "task-brief",
    category: "Student task brief",
    title: "Brief Structure",
    snippet: "A task is built from message, insight, narrative and delivery.",
    detail:
      "The student is not only asked to submit an answer. The brief quietly trains a sequence of thinking: frame the message, form the insight, shape the narrative, and deliver it clearly.",
  },
  {
    id: "assessment-rubric",
    category: "Assessment rubric",
    title: "Visible Criteria",
    snippet: "Quality is translated into standards students can inspect.",
    detail:
      "Rubrics turn broad expectations into observable qualities. The game uses them as evidence that learning is structured, not guessed.",
  },
  {
    id: "tutor-feedback",
    category: "Tutor feedback",
    title: "Margin Comment",
    snippet: "Feedback points students from surface fixes to deeper revision.",
    detail:
      "Tutor notes create a micro record of growth. They reveal how a first draft becomes stronger through hierarchy, audience fit, flow and detail.",
  },
  {
    id: "group-note",
    category: "Group meeting note",
    title: "Shared Direction",
    snippet: "Teams align before they refine and present.",
    detail:
      "Collaboration is shown through the practical documents students create together: meeting notes, role agreements and decision records.",
  },
  {
    id: "version-history",
    category: "Version history",
    title: "Progress Trail",
    snippet: "Each version proves the work has moved.",
    detail:
      "Version history turns effort into evidence. It shows how research, critique and revision accumulate across a project.",
  },
  {
    id: "career-workshop",
    category: "Career workshop note",
    title: "Skill Translation",
    snippet: "Students practise describing what their work proves.",
    detail:
      "Employability is framed as translation: turning assignments into examples, examples into capability, and capability into future readiness.",
  },
  {
    id: "presentation-proof",
    category: "Student presentation evidence",
    title: "Final Story",
    snippet: "A presentation makes reasoning visible to others.",
    detail:
      "The final presentation asks the student to tell a coherent evidence-based story, not simply display finished work.",
  },
  {
    id: "industry-collab",
    category: "Industry collaboration snippet",
    title: "Live Constraint",
    snippet: "Professional relevance appears through constraints and audience needs.",
    detail:
      "The prototype treats partner-style briefs as small moments where academic learning meets outside expectations.",
  },
  {
    id: "community-impact",
    category: "Community impact snippet",
    title: "Beyond Self",
    snippet: "The strongest outcomes create value beyond the classroom.",
    detail:
      "The final assignment connects student capability to wider contribution, echoing the campaign idea that large value is proven in small actions.",
  },
  {
    id: "alumni-success",
    category: "Alumni success snippet",
    title: "Future Signal",
    snippet: "Graduate stories turn possibility into evidence.",
    detail:
      "Alumni-style evidence helps the user see how a learning moment can travel into a future path.",
  },
];

export const macroValues: MacroValue[] = [
  {
    id: "our-story",
    title: "Our story",
    summary: "Leadership, strategy, culture and people shape the university's public character.",
    items: ["Leadership & governance", "Our strategy", "Our culture", "Our people"],
    href: "https://www.unsw.edu.au/about-us/our-story",
  },
  {
    id: "our-impact",
    title: "Our impact",
    summary: "Societal impact, innovation and enterprise connect university work to wider change.",
    items: ["Societal impact", "Innovation", "Enterprise", "Centres & institutes"],
    href: "https://www.unsw.edu.au/about-us/innovation-impact",
  },
  {
    id: "collaboration",
    title: "Collaboration",
    summary: "Community, industry and submissions frame collaboration as active public exchange.",
    items: ["Community", "Industry", "Submissions"],
    href: "https://www.unsw.edu.au/about-us/collaboration",
  },
  {
    id: "our-campus",
    title: "Our campus",
    summary: "Faculties, schools, respect, diversity and library life ground the campus experience.",
    items: ["Faculties & Schools", "Respect & diversity", "Library"],
    href: "https://www.unsw.edu.au/about-us",
  },
  {
    id: "excellence",
    title: "Excellence",
    summary: "Education, research, rankings and human resources express institutional excellence.",
    items: ["Education", "Research", "Rankings & reputation", "Human resources"],
    href: "https://www.unsw.edu.au/about-us/excellence",
  },
];

export const portalAssignments: PortalAssignment[] = [
  {
    id: 1,
    title: "Mind of the Brief",
    difficulty: "2/5",
    effort: "10-15 min",
    brief:
      "A locked file has appeared beside the Week 02 materials. The file name appears to follow an internal course archive convention, but the password is not contained in the file name, the upload date or the document number. The password is embedded in the way the course materials describe the intellectual work expected before a campaign response can be produced. Read the reference pack carefully and submit the 4-letter password.",
    prompt: "LOCKED FILE: KMH_01_BRIEF.zip\nPassword required: _ _ _ _\n\nSubmit the password required to open the locked file.",
    answer: "MIND",
    unlockedWord: "MIND",
    hints: [
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
    ],
    successTitle: "Assignment 01 Submitted - Micro Proof: Mind",
    successText:
      "You unlocked the first micro proof: MIND. This task shows that a university assignment is not only a topic to complete. It is a structure for thinking. The value of the brief lies in how it trains students to move from meaning, to audience uncertainty, to evidence structure, to final form. At UNSW, rigour begins before the final submission. It begins in the way a brief teaches students to think.",
    references: [
      {
        id: "a1-meaning",
        type: "MEANING",
        title: "Meaning Before Production",
        preview: "The first movement slows campaign work down before public output.",
        content: `Students often enter the first campaign assignment with the wrong kind of speed. They want to choose a poster style, write a slogan, design an interface, or decide which platform should appear first. This is understandable, because a campaign usually looks public-facing at the end. However, the visible work is not where the thinking begins. Before anything is built, the student has to slow down and ask what the response is actually trying to say.

In weaker submissions, useful facts appear too early and too separately. Rankings, facilities, teaching quality, graduate outcomes, student support, and testimonials may all be included, but they remain disconnected pieces of information. In stronger submissions, the same materials are controlled by one clear central claim. Every piece of evidence serves that claim instead of competing for attention. The first movement is therefore not about producing communication, but about deciding the meaning that will govern the whole response.`,
      },
      {
        id: "a1-audience",
        type: "AUDIENCE",
        title: "Reading the Audience Pressure",
        preview: "The second movement turns a broad audience label into a sharper judgement problem.",
        content: `The second movement begins when the student stops treating the audience as a simple label. A campaign cannot be built only on phrases such as "prospective students", "parents", or "young people interested in studying abroad". These labels may describe who the audience is, but they do not explain how the audience thinks. A useful audience reading has to enter the pressure inside their judgement.

For example, the audience may already know the university's name, but only in an incomplete way. They may accept some evidence, such as concrete teaching practices or career-related support, while dismissing other claims as ordinary promotion. They may be attracted by rankings but still doubt what happens after admission. The student must therefore identify not only what the audience sees, but also what they question, resist, compare, and need to believe before they can be persuaded. This movement turns a broad audience description into a sharper reading of the audience's hidden tension.`,
      },
      {
        id: "a1-proof-route",
        type: "PROOF ROUTE",
        title: "Building the Order of Proof",
        preview: "The third movement arranges evidence into a route the reader can follow.",
        content: `The third movement is about the order of proof. Evidence should not be placed into the assignment simply because it is available. A strong submission does not behave like a storage room for facts. It behaves more like a route that the reader can follow. The student has to decide which evidence should come first, what it prepares the reader to understand, and how the next proof point develops the argument rather than repeats it.

A reader should feel that each example arrives because the argument needs it. A point about teaching design may lead to a point about research-led learning. A point about academic support may then show how students are guided through difficulty rather than left alone. A point about real-world learning may finally demonstrate how knowledge becomes practice. In this way, the campaign rationale gains movement: it travels from problem to evidence, from evidence to implication, and from implication to response. The task is not only to collect proof, but to build a clear path through it.`,
      },
      {
        id: "a1-form",
        type: "FORM",
        title: "The Final Public Shape",
        preview: "The fourth movement turns settled thinking into a public campaign form.",
        content: `The fourth movement becomes visible only after the earlier thinking has been settled. At this stage, the work can finally choose its public form. The student may decide on a website, an outdoor poster, a social media post, a video, an interactive evidence wall, or a sequence of campaign touchpoints. But these choices should not feel decorative. They should carry the logic that has already been formed.

Medium, tone, sequence, interface, visual hierarchy, and writing style all become meaningful only when they express the argument. A website might allow the audience to explore evidence step by step. A poster might create curiosity and direct attention to a deeper proof system. A social media post might translate one specific doubt into one specific piece of evidence. In this course, presentation is not a final layer placed over thinking. It is the final public shape of thinking.`,
      },
    ],
  },
  {
    id: 2,
    title: "Hand of Revision",
    difficulty: "3/5",
    effort: "15-20 min",
    brief:
      "A draft feedback pack has been restored from the course archive, but the materials appear in the wrong order. The student's first draft, the tutor's response, a workshop handout and a revision journal all describe the same process from different angles. Submit the 4-letter principle that describes how the draft was rebuilt.",
    prompt: "Hidden revision principle: _ _ _ _\nSubmit the revision principle.",
    answer: "HAND",
    unlockedWord: "HAND",
    hints: [
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
    ],
    successTitle: "Assignment 02 Submitted - Micro Proof: Hand",
    successText:
      "You unlocked the second micro proof: HAND. This task shows that strong academic work is made through revision. The draft was not improved by surface correction alone. It was rebuilt through hierarchy, audience focus, narrative movement and detail precision. At UNSW, learning appears in the student's hand: drafting, remaking, tightening and proving work through process.",
    references: [
      {
        id: "a2-draft",
        type: "DRAFT",
        title: "Draft v1: Campaign Rationale Extract",
        preview: "A student's first version before revision.",
        content: `UNSW should communicate its value to Chinese students and parents because many people misunderstand Australian universities. Some people think applying is easy, so they may assume studying is also easy. This is not true because UNSW has strong courses, strong students, demanding assignments, group projects, career support and a strong global reputation.

The campaign can use the idea of a Student ID Portal. Users can create an account and complete several tasks. This connects to the online joke that applying to some universities feels like registering for a game account. The website can show that registration may look simple, but the learning process is not simple. This could make the campaign interactive and memorable.

The campaign should also show UNSW's ranking, campus, global reputation and employment outcomes. These are important because parents and students care about whether the school is recognised. We can combine large official information with small student evidence. This connects to the slogan "见大，也见微".

The visual style should be premium, clean and serious. The reference documents inside the website should include briefs, rubrics, feedback notes and project records. These materials can help users understand that the university experience is rigorous.

Archive note:
This file contains many useful materials, but it has not yet been shaped into a revision principle.`,
      },
      {
        id: "a2-feedback",
        type: "FEEDBACK",
        title: "Tutor Feedback Letter: Finding the Spine",
        preview: "The tutor identifies the first problem in the draft.",
        content: `Thank you for submitting the first draft. The project has a promising strategic route, but the revision should not begin with grammar, visual polish or more examples.

The main issue is that the strongest idea is not yet given enough authority. The draft contains reputation, ranking, stereotypes, website interaction, parent concerns, student evidence and visual tone. All of these elements may be useful, but at the moment they stand beside one another with almost equal weight. Because of this, the reader has to search for the centre of the argument.

The first revision should decide which idea controls the others. If the campaign is really about the gap between easy entry and demanding learning, then the online registration joke should not be treated as one creative detail among many. It should become the organising point. Rankings, micro-evidence, website interaction and visual style should then sit beneath it and support it.

A stronger draft will not simply add more proof. It will arrange the existing proof so that the reader can see what leads, what supports, and what belongs in the background.`,
      },
      {
        id: "a2-workshop",
        type: "WORKSHOP",
        title: "Audience Workshop Note: Reading the Pressure",
        preview: "A workshop note explains why Chinese students and parents is still too broad.",
        content: `A campaign cannot be revised properly while the audience remains a label at the top of the page. "Chinese students and parents" may describe the broad group being addressed, but it does not yet explain the pressure inside their judgement.

A more useful reading asks what this group already believes, what they doubt, and what kind of evidence they are likely to trust. They may already know that UNSW is a recognised university. They may have seen rankings, official claims and campus images before. The problem may not be pure awareness. The sharper problem may be credibility: they know the institution is large, but they still want to see whether the learning process is genuinely demanding.

This changes the task of the campaign. If the audience only lacked awareness, the campaign could repeat official information. But if the audience doubts the learning process, the campaign needs to reveal evidence of training: briefs, rubrics, feedback, revision records, collaboration and assessment pressure.

Revision therefore requires the student to move from naming a group to understanding the judgement that must be changed.`,
      },
      {
        id: "a2-journal",
        type: "JOURNAL",
        title: "Revision Journal: Rebuilding the Route",
        preview: "The student records how the argument was reordered.",
        content: `In the first draft, I opened with UNSW's strengths because I thought that would make the campaign feel credible. After the feedback, I realised the opening was not exactly wrong, but it did not create the strongest route for the reader. It gave information before it created a reason to care.

I moved the online joke about easy registration to the beginning because it gives the audience a recognisable entry point. From there, I introduced the deeper perception issue: some people may confuse easy application with easy study. After that, I explained why micro-evidence matters. If the campaign wants to prove that learning is demanding, it needs to show the process rather than only state the result.

Only then did the Student ID Portal become meaningful. It was no longer just an interactive website idea. It became the mechanism that lets the audience move through the evidence themselves. The order now travels from joke to doubt, from doubt to proof, and from proof to campaign response.

The draft became easier to explain because the reader no longer met the materials as separate claims. The argument started to move.`,
      },
      {
        id: "a2-marker",
        type: "MARKER NOTE",
        title: "Marker Commentary: From General Claims to Exact Proof",
        preview: "The marker explains the final stage of improvement.",
        content: `Draft 2 is stronger because the student has stopped relying on broad claims such as "strong courses", "serious university" and "good career support". These phrases are not necessarily false, but they ask the reader to believe too much without showing enough.

The revised version replaces general description with smaller and more exact forms of proof. Instead of only saying the course is rigorous, it shows assignment briefs, marking rubrics, tutor feedback, revision logs and collaboration records. Instead of saying students are trained, it shows the process through which work is drafted, challenged, rebuilt and submitted.

The language also becomes more precise because the examples are more precise. The campaign no longer depends on large promotional adjectives. It lets the evidence carry the claim.

This stage matters, but it works only because the larger decisions have already been made. Once the central idea, audience tension and route of the argument are clear, the smaller choices can finally become sharp.`,
      },
      {
        id: "a2-copyedit",
        type: "COPYEDIT",
        title: "Copyediting Sheet",
        preview: "A useful but secondary list of wording changes.",
        content: `Suggested wording changes:
Replace "good university" with "credible institution".
Replace "make people believe" with "make the learning process visible".
Replace "strong students" with a more specific example.
Avoid repeating "serious" in multiple paragraphs.
Check whether "portal", "website" and "interactive prototype" refer to the same object.

Copyeditor note:
These changes may improve expression, but they do not rebuild the draft. They should be applied only after the larger revision has already been completed.`,
      },
    ],
  },
  {
    id: 3,
    title: "Heart of Collaboration",
    difficulty: "4/5",
    effort: "20-30 min",
    brief:
      "A collaborative project archive has been partially restored. The final presentation deck survived, but the process documents are scattered across email, fieldwork notes, meeting records, critique notes and peer review. Reconstruct the five-stage working method behind the project.",
    prompt: "Initial stage display: [Refine] [Tell] [Hear] [Align] [Explore]",
    answer: "HEART",
    unlockedWord: "HEART",
    stages: ["Refine", "Tell", "Hear", "Align", "Explore"],
    correctStages: ["Hear", "Explore", "Align", "Refine", "Tell"],
    hints: [
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
    ],
    successTitle: "Assignment 03 Submitted - Micro Proof: Heart",
    successText:
      "You unlocked the third micro proof: HEART. This task shows that learning is not only individual performance. It depends on listening, exploring, aligning, refining and telling. Collaboration gives academic work its human depth. At UNSW, students do not only learn to answer. They learn to hear others, negotiate direction, build together and turn shared work into meaningful communication.",
    references: [
      {
        id: "a3-email",
        type: "EMAIL",
        title: "Community Partner Email",
        preview: "An email sent before the first project workshop.",
        content: `Subject:
Before Friday's session

Hi team,

I have read your initial project note and I agree that the perception issue is worth exploring. However, before you bring campaign ideas into the room, I want to ask you to spend the first workshop listening.

The people you are speaking to may not describe the problem in the same language. Some may talk about rankings. Some may talk about whether a degree is respected. Some may repeat the online joke that applying is easy. Others may not have a clear position, but their hesitation will still be useful.

Please record the exact words people use. Do not translate everything too quickly into campaign language. The texture of the doubt matters. If the team begins with a finished answer, you may miss the difference between low awareness, weak trust and concern about the learning process.

Bring questions, not conclusions.

Best,
Community Project Partner`,
      },
      {
        id: "a3-field",
        type: "FIELD NOTES",
        title: "Fieldwork Debrief Essay",
        preview: "A reflective fieldwork document written after audience conversations.",
        content: `The first round of conversations changed the team's understanding of the problem. The issue was not simply that prospective students and parents had never heard of UNSW. Several participants already knew the ranking or had seen agency materials. What they lacked was not information in the broadest sense, but confidence in what the learning experience actually demanded.

One student said that official university information often felt "too far away". A parent said that rankings were useful, but they did not show whether students were pushed, corrected or trained. Another participant referred to online discussions about Australian university applications and asked whether easy admission implied easy study.

The team placed these responses onto a research wall. The early clusters included application stereotype, parent trust barrier, HR recognition, academic pressure, student process evidence, official tone and interactive proof. At this stage, the team did not choose one direction. The purpose was to widen the possible routes and understand which tension appeared most frequently across the material.`,
      },
      {
        id: "a3-transcript",
        type: "TRANSCRIPT",
        title: "Studio Meeting Transcript",
        preview: "An internal meeting where the team chooses a shared campaign logic.",
        content: `Research lead:
"The fieldwork suggests that recognition and trust are not the same thing. People may see the university as large but still want process evidence."

Copy lead:
"That connects to '见大，也见微'. The large image is already there, but the campaign has to reveal the small evidence behind it."

Web lead:
"The Student ID Portal can carry that. Registration is easy, but the assignments inside are demanding. It turns the joke into an experience."

Visual lead:
"We have to protect the university tone. The interaction can be interesting, but the shell needs to feel official."

Presentation lead:
"So the whole project should follow one line: users first see institutional scale, then discover micro proof through the portal."

Meeting conclusion:
The team agreed that all touchpoints should support the same logic. The website, puzzle mechanism, XiaoHongShu content and metro posters should not become separate ideas.`,
      },
      {
        id: "a3-critique",
        type: "CRITIQUE",
        title: "Tutor Critique Memo",
        preview: "Tutor feedback after an early prototype review.",
        content: `The concept has potential, but the execution still needs tightening. The current prototype sometimes feels closer to a puzzle game than a university experience. The interaction is useful only if it makes the academic process more visible.

The strongest part of the idea is the contrast between easy registration and demanding assignments. Keep that contrast, but make the assignments feel like course materials rather than riddles. The clue system should look like briefs, feedback notes, rubrics, draft revisions, meeting records and portfolio evidence.

The tone also needs adjustment. A university brand can be playful in structure, but not childish in surface. The page should first feel official, then gradually reveal the interactive challenge. The audience should feel that they have entered a student portal, not a detective room.

Before building more pages, narrow the logic of each assignment. One task should represent thinking. One should represent revision. One should represent collaboration. One should represent transformation. This will make the experience more coherent.`,
      },
      {
        id: "a3-presentation",
        type: "PRESENTATION",
        title: "Final Presentation Rehearsal Note",
        preview: "A rehearsal document for the final project presentation.",
        content: `The final presentation should not simply display the finished website. It should explain how the project developed.

The opening should introduce the perception problem and the online joke around easy application. The next section should explain why recognition is not the same as trust. The audience may see UNSW's scale, but still want evidence of the training process.

The big idea should be introduced as the bridge between the large and the small: "见大，也见微". The website should then demonstrate this idea in experience form. Users first encounter an official university-style homepage. They then create a Student ID and discover that the real challenge lies inside the assignments.

The media section should explain how XiaoHongShu posts and metro posters drive users toward the portal. The conclusion should return to the central argument: the value of a university is not only seen in rankings or official claims. It is also proven through the small traces of student development.`,
      },
      {
        id: "a3-peer",
        type: "PEER REVIEW",
        title: "Peer Review Reflection",
        preview: "A peer review note describing how the group actually worked.",
        content: `The group became more effective when members stopped defending separate ideas and began treating the project as one shared logic. At first, the research, website, visual direction and media plan felt like different pieces. The turning point came when the team recognised that every part should reveal the same movement from institutional scale to micro evidence.

The research lead brought audience language into the room. The group then widened the possible directions before choosing one. After that, the team agreed on a single route and divided responsibilities. Tutor feedback forced the group to narrow the tone and make the reference materials more academically believable. The final stage was not simply making slides, but turning the whole process into a story the audience could follow.

This was the most important lesson of the collaboration: the final idea was not produced by one person having a better answer. It came from listening, opening possibilities, committing to a shared frame, sharpening the work and communicating the result.`,
      },
      {
        id: "a3-assets",
        type: "ASSET LIST",
        title: "Export Folder",
        preview: "A final export folder that does not show the working process.",
        content: `Final exported files:
01_homepage_mockup.png
02_dashboard_mockup.png
03_assignment_page.png
04_xhs_cover.png
05_metro_poster.png
06_completion_report.png

Producer note:
The file numbers show export order only. They were assigned during final packaging and do not represent the order in which the project was developed.`,
      },
    ],
  },
  {
    id: 4,
    title: "Progress Matrix",
    difficulty: "5/5",
    effort: "30-40 min",
    brief:
      "The final assignment asks you to translate a student journey into an institutional promise. The reference pack contains portfolio evidence from different stages of learning. The final code is not written directly in the documents. Read the evidence, identify the graduate qualities implied by each document, order them through the development matrix and submit the final 8-letter code.",
    prompt:
      "Final matrix code: _ _ _ _ _ _ _ _\nMind shapes thinking. Hand shapes work. Heart shapes collaboration. What do they become?",
    answer: "PROGRESS",
    unlockedWord: "PROGRESS",
    hints: [
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
      "No additional guidance has been released for this assignment.",
    ],
    successTitle: "Assignment 04 Submitted - Final Micro Proof: Progress",
    successText:
      "You unlocked the final micro proof: PROGRESS. Mind shapes thinking. Hand shapes work. Heart shapes collaboration. Together, they become progress: the movement from classroom effort to meaningful capability and wider contribution. The campaign promise is not that UNSW only looks impressive from far away. Its value becomes believable when users can see the small traces of student development: the brief, the draft, the feedback, the group process, the reflection and the final transformation.",
    references: [
      {
        id: "a4-portfolio-a",
        type: "PORTFOLIO",
        title: "Portfolio Extract A: Defining the Actual Issue",
        preview: "A student explains how the project moved from a broad topic to a precise issue.",
        highlightedQuality: "Problem-solving",
        content: `The team's first version of the problem was too broad. We wrote that UNSW needed stronger promotion in China, but that statement could apply to almost any international university. It did not explain what kind of misunderstanding the campaign was trying to change.

The project became clearer when we separated recognition from trust. Many people may already know that UNSW has a high ranking or a strong reputation. The more interesting issue is whether they believe the learning process behind that reputation is demanding, structured and valuable.

This changed the task. We were no longer simply trying to say that the university is good. We were trying to respond to a specific perception gap: people might see the scale of the institution, but not the process that produces student capability.

Reviewer comment:
The student shows an ability to diagnose the real communication issue before proposing a response.`,
      },
      {
        id: "a4-portfolio-b",
        type: "METHODS",
        title: "Portfolio Extract B: Research Synthesis",
        preview: "A methods note showing how the campaign insight was built.",
        highlightedQuality: "Research",
        content: `The team worked across several kinds of material: audience comments, informal online discussions, university communication examples, application stereotypes, course document samples, tutor feedback formats and campaign references. These sources did not immediately produce a single answer.

Some materials suggested that ranking still mattered. Some suggested that parents wanted visible evidence of academic pressure. Some suggested that students responded more strongly to interactive experience than to formal claims. The team compared the sources and looked for a tension that appeared across different types of evidence.

The final insight was therefore not treated as a personal opinion. It was built from repeated patterns: large institutional claims may attract attention, but small process-based evidence may create belief.

Reviewer comment:
The student supports the campaign direction through gathered, compared and interpreted evidence.`,
      },
      {
        id: "a4-portfolio-c",
        type: "REFLECTION",
        title: "Portfolio Extract C: Changing the First Assumption",
        preview: "A reflection on how the student changed direction.",
        highlightedQuality: "Open-mindedness",
        content: `At first, I thought the campaign should focus on global ranking, employability and the Sydney campus. Those messages felt safe because they were positive and easy to understand. However, the audience research made me realise that safe messages are not always the most persuasive ones.

The audience did not only need to know that UNSW was large or well-ranked. They wanted to understand what students actually experience after admission. This forced me to reconsider my original direction.

The campaign became stronger when I stopped defending the first idea and allowed the evidence to change the route. Instead of adding more official claims, we began looking for smaller proof: briefs, feedback, revisions, group meetings and completion records.

Reviewer comment:
The student remains willing to revise their assumption when new evidence changes the problem.`,
      },
      {
        id: "a4-portfolio-d",
        type: "PROGRESS LOG",
        title: "Portfolio Extract D: Development Across the Semester",
        preview: "A development log tracking how the project changed.",
        highlightedQuality: "Growth",
        content: `Week 03:
The project is broad. The team wants to show that UNSW is strong, but the proof points feel generic.

Week 05:
The application stereotype becomes a possible entry point. The team starts connecting the idea of registration to a deeper student challenge.

Week 07:
The website structure becomes clearer. The official shell and hidden assignment system begin to support the campaign idea.

Week 09:
Tutor feedback suggests that the puzzles should feel less like riddles and more like academic documents. The team begins rewriting the reference pack.

Week 11:
The final logic becomes more controlled. Users first see the scale of the university, then discover small pieces of evidence that reveal the learning process.

Reviewer comment:
The project shows visible development through repeated critique, adjustment and sharpening.`,
      },
      {
        id: "a4-portfolio-e",
        type: "JOURNAL",
        title: "Portfolio Extract E: Reflection on Learning",
        preview: "A student reflects on the meaning of micro-evidence.",
        highlightedQuality: "Reflection",
        content: `The most important change in my thinking was understanding that proof does not always need to be loud. At first, I thought the campaign needed impressive claims and dramatic visuals. Later, I realised that a small document can sometimes carry more credibility than a large slogan.

A rubric can show what students are expected to do. A draft can show how work begins imperfectly. Tutor feedback can show how standards are applied. A meeting note can show how collaboration works. A completion report can show progress through effort.

This changed how I understood "见大，也见微". The "big" is not removed. It is made believable by the "small".

Reviewer comment:
The student explains not only what changed, but how and why their thinking changed.`,
      },
      {
        id: "a4-portfolio-f",
        type: "WORKSHOP",
        title: "Portfolio Extract F: Career Translation Workshop",
        preview: "A workshop note connecting academic process to future capability.",
        highlightedQuality: "Employability",
        content: `Students often underestimate the value of process evidence. A finished project is useful, but the process behind it can reveal capability more clearly.

A research synthesis can become evidence of analytical ability. A tutor feedback cycle can show resilience and revision. A group project can demonstrate collaboration. A campaign prototype can show strategic communication. A final presentation can show audience awareness.

The workshop asks students to describe not only what they made, but what capability the work proves. This is especially important when academic work becomes part of a portfolio, interview answer or professional narrative.

Reviewer comment:
The student learns to translate classroom process into future-facing capability.`,
      },
      {
        id: "a4-portfolio-g",
        type: "IMPACT NOTE",
        title: "Portfolio Extract G: Community Impact Statement",
        preview: "A note explaining the value of the project beyond assessment.",
        highlightedQuality: "Social impact",
        content: `The project does not only help the team complete an assignment. It responds to a wider perception problem around international education, credibility and how university value is judged.

By turning vague claims of academic strength into visible process evidence, the campaign gives audiences a more concrete way to evaluate value. It also encourages a more responsible form of communication. Instead of relying only on ranking language or polished imagery, the project shows the work behind the result.

The strongest version of the campaign creates value for prospective students, families, current students and the university brand. It makes the learning process more visible and therefore more discussable.

Reviewer comment:
The project creates value beyond the student's own submission and connects learning to a wider context.`,
      },
      {
        id: "a4-portfolio-h",
        type: "SUMMARY",
        title: "Portfolio Extract H: Final Strategy Summary",
        preview: "A strategy summary connecting audience tension, interaction and institutional message.",
        highlightedQuality: "Strategy",
        content: `The final campaign direction is built around one strategic move: transform a negative online joke into an entry point for discovering academic process.

Instead of denying the stereotype directly, the campaign absorbs it. The registration experience remains simple, echoing the joke that applying can feel like creating an account. But after registration, users enter a student assignment challenge that requires reading, reasoning and persistence.

This turns the audience's assumption into an experience. The user does not just hear that UNSW has rigour. They encounter a small simulation of how rigour feels: brief, evidence, feedback, revision, collaboration and completion.

Reviewer comment:
The campaign connects audience tension, interaction design and institutional message into one focused direction.`,
      },
      {
        id: "a4-matrix",
        type: "MATRIX",
        title: "Development Matrix",
        preview: "A matrix used in the final portfolio review.",
        content: `Development matrix:
1. The student first learns to define the actual issue rather than respond to a vague topic.
2. The student builds claims from gathered and interpreted evidence.
3. The student remains willing to change direction when evidence challenges the first assumption.
4. The student shows visible development through drafts, critique and adjustment.
5. The student explains how and why their thinking changed.
6. The student translates academic process into future capability.
7. The student creates value beyond the self and beyond the classroom.
8. The student connects decisions into a focused direction.

Portfolio note:
The matrix should be read alongside the evidence extracts. The code is produced when the qualities implied by the extracts are placed in developmental order.`,
      },
      {
        id: "a4-coordinator",
        type: "COORDINATOR NOTE",
        title: "Coordinator Note: Final Portfolio Review",
        preview: "A coordinator connects the final assignment to the earlier three tasks.",
        content: `The first task asked students to understand the intellectual centre of a brief. The second task showed that work becomes stronger through revision. The third task demonstrated that collaboration is a method, not merely a group arrangement.

The final task asks what these traces become when they accumulate. A brief alone may seem small. A feedback note alone may seem small. A meeting record alone may seem small. But together, they show the movement from effort to capability.

The final code is not a decorative slogan placed over the evidence. It should emerge from the evidence.`,
      },
      {
        id: "a4-poster",
        type: "POSTER",
        title: "Generic Graduate Attribute Poster",
        preview: "An early visual poster that does not belong to the matrix.",
        content: `Poster copy:
Creativity
Leadership
Confidence
Global vision
Innovation
Curiosity
Belonging
Ambition

Design note:
This poster was created during an early visual exploration. It uses positive but generic language. It does not come from the portfolio evidence sequence and should not be treated as part of the final matrix.`,
      },
    ],
  },
];
