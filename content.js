/* Site content. Edit this file directly, or use admin.html (password protected).
   Text fields support **bold** and line breaks. */
window.SITE_CONTENT = {
  "site": {
    "title": "Minjoon Jack Kim",
    "brand": "JAↃK ꓘIM",
    "footer": "© 2026 Minjoon Jack Kim",
    "footerNote": "Seoul, Cape Town, State College",
    "description": "Minjoon Jack Kim — computer science and statistics student at Penn State, robotics transformation consultant intern at RLWRLD, CFA Level II candidate, endurance athlete.",
    "schema": 3
  },
  "profile": {
    "name": "Minjoon Jack Kim",
    "nameKo": "김민준",
    "quote": "Where there's a will, there's a way",
    "photo": "images/profile.jpg",
    "roles": [
      "Robotics Transformation (RX) Consultant @RLWRLD"
    ],
    "contact": [
      {
        "label": "Affiliation",
        "value": "",
        "href": "",
        "lines": [
          {
            "value": "Pennsylvania State University\n(B.S Computer Science & Statistics)",
            "href": "https://www.eecs.psu.edu/departments/EECS-Departments-Computer-Science-Engineering3.aspx",
            "icon": "images/logos/university-seal.jpg",
            "_id": "ak2001"
          },
          {
            "value": "Robotics Transformation @RLWRLD",
            "href": "https://rlwrld.ai/",
            "icon": "images/logos/favi.webp",
            "_id": "ak2002"
          }
        ],
        "_id": "ak2000"
      },
      {
        "label": "Location",
        "value": "Seoul, South Korea",
        "href": "",
        "_id": "ak2003"
      },
      {
        "label": "Email",
        "value": "minjoonkim15@gmail.com",
        "href": "mailto:minjoonkim15@gmail.com",
        "_id": "ak2004"
      },
      {
        "label": "LinkedIn",
        "value": "Minjoon Jack Kim",
        "href": "https://www.linkedin.com/in/minjoonjkim",
        "_id": "ak2005"
      }
    ],
    "focus": [
      "Physical AI",
      "Robotics Foundation Model",
      "VLA",
      "Robotics Deployment"
    ],
    "cover": {
      "theme": "mint",
      "image": "images/covers/40522-61113-826.jpg"
    },
    "headline": "",
    "resumeUrl": ""
  },
  "tabs": [
    {
      "id": "about",
      "label": "Profile",
      "blocks": [
        {
          "type": "text",
          "title": "About",
          "paragraphs": [
            "I was born in South Korea, spent my childhood in Hong Kong, and later moved to South Africa, where I lived for many years. Growing up across different cultures and environments taught me to adapt to unfamiliar situations and to look at people and problems from more than one perspective. I then moved to the United States, where I study Computer Science with a minor in Statistics at Pennsylvania State University, learning how to structure complex problems logically and solve them with data and technology.",
            "After finishing my military service, I took a gap year away from university to see how industry actually works. I am currently a Robotics Transformation Consultant Intern at RLWRLD, a Physical AI startup that develops the real-world intelligence robots need in order to understand and act in the physical world. My team analyses how sites across manufacturing, logistics, hospitality and other industries operate and where automation is needed, and designs the strategy and execution plans for bringing robots and Physical AI into real work.",
            "My role here is to connect the technology with the business. That ranges from walking a client's site to find the tasks a robot could take on, to building the frameworks and data platforms that assess whether a robot can actually be deployed. I keep learning that what is technically possible and what is genuinely valuable on site are not always the same thing, and that judging where and how a technology should be used matters as much as building a good one.",
            "Outside of work, endurance sport is a large part of my life. I run road races and ultramarathons, and I am currently training across swimming, cycling and running with an Ironman finish as my goal. It has been more than a hobby: it taught me how to hold a pace over long stretches of time, and how to keep moving forward through difficulties I did not plan for.",
            "“Where there’s a will, there’s a way” is the motto I live by. Even when no clear answer or path is visible at the start, I believe a clear will, constant attempts and steady execution will eventually make one. That belief underpins how I take on new environments, how I work through complex problems, and how I move towards my own goals."
          ],
          "_id": "defs45"
        },
        {
          "type": "entries",
          "title": "Experience",
          "entries": [
            {
              "heading": "Robotics Transformation (RX) Consultant Intern",
              "org": "RLWRLD",
              "location": "",
              "when": "May 2026 – Present",
              "current": true,
              "bullets": [
                "Redesigned a domestic hotel group’s operating processes into robot deployment scenarios, analysing the automation feasibility of several hundred subtasks to derive labour handling capacity, the number of robots required, and the case for adoption.",
                "Produced client proposals and executive presentations across three industries — hospitality, manufacturing and logistics — turning the technical feasibility and deployment economics of robotics into business cases for decision-making.",
                "Led an AI-powered automation assessment product from concept through productization: established an evidence-based verdict framework that rates robot deployment readiness from a single worksite video, and built the VLM Ops pipeline behind it, integrating evaluation rubrics, versioned decision logic and PostgreSQL job orchestration to support three video input sources and assessment results in both Korean and English.",
                "Designed the workflows and database schema for the data platform and developed its backend, implementing a six-stage pipeline that turns field footage into model training data and leading its productization.",
                "Extended robotics assessment and data processing capability into product assets through productization, contributing to the groundwork that led to an AWS partnership."
              ],
              "_id": "ak2006"
            },
            {
              "heading": "Seoul Metro (Social Service Agent)",
              "org": "Namtaeryeong Station, Line 4",
              "location": "Voluntary enlistment as an overseas permanent resident",
              "when": "Aug 2024 – May 2026",
              "current": false,
              "bullets": [
                "Kept passengers safe inside the station, and used the night-shift rotation (three teams, two shifts) to self-study, passing CFA Level 1 and sitting Level 2."
              ],
              "_id": "ak2008"
            }
          ],
          "_id": "8xp0ai"
        },
        {
          "type": "table",
          "title": "Projects",
          "rows": [
            {
              "name": "TREE",
              "text": "In-house engine that assesses, from on-site work video, when a humanoid robot can take over a task. As founding engineer I built the VLM-based multi-axis assessment, 3D hand-motion extraction (MANO mesh recovery), object-type classification, and its deployment and operations.",
              "tag": "Python · TypeScript",
              "_id": "tree02",
              "href": ""
            },
            {
              "name": "Blackjack RL",
              "text": "Q-learning agent built in a Gymnasium environment, with an integrated GUI that visualizes how the model interacts with the environment.",
              "tag": "Python",
              "_id": "ak200e",
              "href": ""
            },
            {
              "name": "Chess AI",
              "text": "Improved move selection with a minimax algorithm using an evaluation function and alpha-beta pruning.",
              "tag": "Python",
              "_id": "ak200f",
              "href": ""
            },
            {
              "name": "Airbnb Pricing",
              "text": "Analyzed the drivers of rental prices in a socioeconomic dataset using regression analysis and stepwise model selection.",
              "tag": "R",
              "_id": "ak200g",
              "href": ""
            }
          ],
          "_id": "emme39",
          "layout": "cards"
        },
        {
          "type": "skills",
          "title": "Skills",
          "rows": [
            {
              "label": "Programming",
              "items": [
                "Python",
                "C++",
                "C",
                "C#",
                "Java",
                "SQL",
                "R",
                "Linux"
              ],
              "text": "",
              "_id": "ak200h"
            },
            {
              "label": "Infrastructure",
              "items": [
                "AWS EC2",
                "RDS PostgreSQL",
                "S3"
              ],
              "text": "",
              "_id": "ak200i"
            },
            {
              "label": "Office",
              "items": [],
              "text": "Microsoft Office Specialist Expert 2016 (Excel, PowerPoint, Word) · Certification no. EF16D26",
              "_id": "ak200j"
            }
          ],
          "_id": "d16um7",
          "under": "emme39"
        },
        {
          "type": "entries",
          "title": "Education",
          "entries": [
            {
              "heading": "Pennsylvania State University",
              "org": "B.S. Computer Science, Minor in Statistics · GPA 3.70 / 4.0",
              "location": "",
              "when": "Expected May 2028",
              "current": false,
              "bullets": [],
              "_id": "ak2009"
            },
            {
              "heading": "American International School of Cape Town",
              "org": "",
              "location": "Cape Town, South Africa",
              "when": "Class of 2021",
              "current": false,
              "bullets": [],
              "_id": "ak200b"
            }
          ],
          "_id": "qip6ci"
        },
        {
          "type": "table",
          "title": "Certifications",
          "rows": [
            {
              "name": "CFA Level 1 Passed",
              "text": "2026.10",
              "tag": "",
              "_id": "ya6a5r",
              "href": ""
            }
          ],
          "_id": "hd94uz",
          "layout": "table",
          "under": "qip6ci"
        },
        {
          "type": "entries",
          "title": "Extracurricular",
          "entries": [
            {
              "heading": "Associate Consultant Trainee",
              "org": "Nittany Lion Consulting Group",
              "location": "",
              "when": "Jan 2024 – May 2024",
              "current": false,
              "bullets": [
                "Completed a selective ten-week bootcamp in consulting fundamentals: market sizing, issue tree analysis, hypothesis-driven problem solving, and client communication frameworks."
              ],
              "_id": "ak200c"
            },
            {
              "heading": "TMT, Vice President",
              "org": "Penn State Capital College Student Investment Fund",
              "location": "",
              "when": "Oct 2021 – May 2023",
              "current": false,
              "bullets": [
                "Produced valuation reports and weekly industry briefings using DCF models, comparable company analysis and EDGAR data, and presented buy/sell recommendations to the investment committee.",
                "Managed a $100M simulated portfolio, returning 35% over the reporting period through sector rotation analysis and relative strength screening."
              ],
              "_id": "ak200d"
            }
          ],
          "_id": "2yvoym",
          "under": "8xp0ai"
        },
        {
          "type": "courses",
          "title": "Coursework",
          "courses": [
            {
              "dept": "Computer Science",
              "code": "CMPSC 121",
              "course": "Introduction to Programming Techniques",
              "description": "Structured programming, arrays, functions, pointers, recursion",
              "_id": "xt3gc6"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 122",
              "course": "Intermediate Programming",
              "description": "Object-oriented programming, core data structures, complexity analysis",
              "_id": "qadmqt"
            },
            {
              "dept": "Information Sciences and Technology",
              "code": "IST 242",
              "course": "Intermediate Object-Oriented Application Development",
              "description": "Encapsulation, inheritance, polymorphism, modular application design",
              "_id": "jhhdop"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 221",
              "course": "Object-Oriented Programming with Web-Based Applications",
              "description": "Object-oriented web applications, reusable components, layered architecture",
              "_id": "0ykfw2"
            },
            {
              "dept": "Computer Engineering",
              "code": "CMPEN 271",
              "course": "Introduction to Digital Systems",
              "description": "Boolean algebra, combinational logic, flip-flops, finite state machines",
              "_id": "f5qd75"
            },
            {
              "dept": "Computer Engineering",
              "code": "CMPEN 275",
              "course": "Digital Design Laboratory",
              "description": "Hands-on digital logic design, simulation, timing verification",
              "_id": "1lwpl9"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 360",
              "course": "Discrete Mathematics for Computer Science",
              "description": "Logic, proofs, induction, combinatorics, recurrence relations, graph theory",
              "_id": "ndca98"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 465",
              "course": "Data Structures and Algorithms",
              "description": "Asymptotic analysis, divide and conquer, graph algorithms, dynamic programming",
              "_id": "y46c40"
            },
            {
              "dept": "Computer Engineering",
              "code": "CMPEN 331",
              "course": "Computer Organization and Design",
              "description": "MIPS assembly, pipelined datapaths, hazards, memory hierarchy",
              "_id": "tlmdnz"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 311",
              "course": "Introduction to Systems Programming",
              "description": "C systems programming in Unix, processes, system calls, interprocess communication",
              "_id": "7s1ifh"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 461",
              "course": "Programming Language Concepts",
              "description": "Syntax and semantics, type systems, scope, language paradigms",
              "_id": "j36g66"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 442",
              "course": "Artificial Intelligence",
              "description": "Heuristic and adversarial search, knowledge representation, probabilistic reasoning",
              "_id": "qhmqkb"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 497",
              "course": "Mathematical Tools in Computer Science",
              "description": "Linear algebra, probability, spectral methods, optimization",
              "_id": "f3oywm"
            },
            {
              "dept": "Computer Science",
              "code": "CMPSC 473",
              "course": "Operating Systems Design and Construction",
              "description": "Scheduling, synchronization, deadlock, virtual memory, file systems",
              "_id": "j03dvw"
            },
            {
              "dept": "Mathematics",
              "code": "MATH 140",
              "course": "Calculus with Analytic Geometry I",
              "description": "Limits, differentiation, optimization, definite integrals",
              "_id": "lbc4ao"
            },
            {
              "dept": "Mathematics",
              "code": "MATH 141",
              "course": "Calculus with Analytic Geometry II",
              "description": "Integration techniques, sequences and series, polar coordinates",
              "_id": "51jk5w"
            },
            {
              "dept": "Mathematics",
              "code": "MATH 220",
              "course": "Matrices",
              "description": "Systems of linear equations, vector spaces, linear transformations, eigenvalues",
              "_id": "55eh2e"
            },
            {
              "dept": "Mathematics",
              "code": "MATH 230",
              "course": "Calculus and Vector Analysis",
              "description": "Partial derivatives, multiple integrals, vector fields, Stokes’ theorem",
              "_id": "3oqkdc"
            },
            {
              "dept": "Statistics",
              "code": "STAT 200",
              "course": "Elementary Statistics",
              "description": "Descriptive statistics, confidence intervals, hypothesis testing, regression",
              "_id": "8d15fa"
            },
            {
              "dept": "Statistics",
              "code": "STAT 414",
              "course": "Introduction to Probability Theory",
              "description": "Random variables, probability distributions, expectation, limit theorems",
              "_id": "gzqx8w"
            },
            {
              "dept": "Mathematics",
              "code": "MATH 415",
              "course": "Mathematical Statistics",
              "description": "Maximum likelihood estimation, hypothesis testing, statistical inference",
              "_id": "7qdgnm"
            },
            {
              "dept": "Statistics",
              "code": "STAT 460",
              "course": "Intermediate Applied Statistics",
              "description": "Design of experiments, blocking, analysis of variance, multiple comparisons",
              "_id": "sdkjup"
            },
            {
              "dept": "Statistics",
              "code": "STAT 462",
              "course": "Applied Regression Analysis",
              "description": "Multiple regression, model selection, residual diagnostics, logistic regression",
              "_id": "6rs0zr"
            },
            {
              "dept": "Physics",
              "code": "PHYS 211",
              "course": "General Physics, Mechanics",
              "description": "Kinematics, Newton’s laws, energy, momentum, rotational motion",
              "_id": "2fc9vt"
            },
            {
              "dept": "Physics",
              "code": "PHYS 212",
              "course": "General Physics, Electricity and Magnetism",
              "description": "Electric and magnetic fields, circuits, electromagnetic induction",
              "_id": "dc63vx"
            }
          ],
          "_id": "81gbis",
          "under": "qip6ci"
        }
      ]
    },
    {
      "id": "blogs",
      "label": "Blogs",
      "blocks": [
        {
          "type": "blog",
          "title": "Blogs",
          "posts": [
            {
              "title": "Building TREE: Evaluating Humanoid Robot Task Readiness from Real-World Video",
              "date": "2026-11-14",
              "slug": "tree",
              "tags": [
                "Physical AI",
                "Vision-Language Models",
                "3D Hand Reconstruction",
                "MLOps"
              ],
              "cover": "",
              "body": "> **Disclosure:** This article discusses an internal system I developed at my current company. Client identities, site-specific information, proprietary evaluation criteria, internal metrics, and operational details have been omitted or generalized. No production screenshots are included, and all diagrams have been recreated to illustrate the underlying architecture. The focus is on the engineering challenges, technical decisions, and implementation work rather than the company's commercial activities.\n\n# TL;DR\n\nI built and deployed **TREE (Task Readiness Evaluation Engine)**, an internal system designed to assess whether humanoid robots can perform real-world tasks, and under what conditions, using videos of human workers.\n\nStarting from the initial commit, I led the system's development across the backend, frontend, evaluation pipeline, infrastructure, and deployment.\n\nTREE combines two complementary approaches:\n\n- **VLM-based task evaluation:** A multimodal vision-language model analyzes work videos against structured evaluation criteria, producing traceable, evidence-backed verdicts.\n- **3D hand-motion analysis:** A hand-reconstruction pipeline extracts movement patterns and manipulation characteristics to help quantify the physical demands of a task.\n\nThe broader objective is to turn subjective, expert-driven assessments of robot deployment feasibility into a structured, auditable, and scalable engineering workflow.\n\n# 1. The Problem: Can a Robot Actually Do This?\n\nBefore deploying a humanoid robot into a real-world environment, one question comes up repeatedly:\n\n**\"Can the robot perform this task?\"**\n\nTraditionally, answering this question has relied heavily on domain experts reviewing videos of human workers and making judgments based on their experience.\n\nWhile expert judgment is valuable, this approach has several limitations:\n\n- **Inconsistency.** Assessments can vary across evaluators and over time.\n- **Limited traceability.** It is often difficult to determine which specific moments in a video support a particular conclusion.\n- **Poor scalability.** Manually evaluating hundreds of tasks becomes increasingly difficult to standardize and maintain.\n\nI wanted to move beyond informal judgments toward a system in which every assessment could be traced to an explicit set of evaluation criteria and supporting video evidence.\n\nThe goal was not to replace human expertise entirely, but to make evaluations more structured, reproducible, and easier to review.\n\nGiven the same video and evaluation specification, the system should provide a consistent framework for understanding how a verdict was reached, even when individual model outputs or human judgments differ.\n\n![System overview: Field videos flow through a data processing engine into task evaluation and hand-motion analysis pipelines. Results are consolidated into a dashboard and structured assessment reports.](media/2026-11/tree-01-overview-en@2x.png)\n\n# 2. My Role\n\nI was responsible for building TREE from its initial implementation through its deployment and ongoing operation.\n\nMy contributions covered several areas:\n\n- **Initial architecture and implementation.** Established the codebase from the first commit and authored approximately 75% of the project's commits.\n- **Full-stack engineering.** Developed the FastAPI backend, Next.js frontend, database schema, asynchronous job processing, model integration, and deployment infrastructure.\n- **Product development.** Defined technical requirements, worked with internal stakeholders, and prioritized improvements based on feedback from actual users.\n- **Production ownership.** Delivered the initial production deployment approximately three weeks after development began and continued maintaining and improving the system afterward.\n\nBeyond implementing individual features, a significant part of the work involved deciding how the system should behave when models returned unreliable results, evaluations changed over time, or computationally expensive workloads competed for limited infrastructure resources.\n\n# 3. System Architecture\n\nTREE follows a layered architecture consisting of a web frontend, API backend, PostgreSQL database, asynchronous job queues, and specialized workers.\n\nThe browser interacts with the frontend, which communicates with the API server. Long-running operations, such as VLM inference and 3D hand reconstruction, are dispatched to background workers rather than executed within the request-response cycle.\n\nFor asynchronous job processing, I chose a **PostgreSQL-backed queue** instead of introducing a separate message broker.\n\nThis reduced the number of infrastructure components we needed to operate while allowing job states and processing results to be managed within the same database.\n\n![Architecture overview: The frontend, API, persistence layer, specialized workers, and external model dependencies are separated by responsibility.](media/2026-11/tree-02-architecture-en@2x.png)\n\n## Separating I/O-Bound and Compute-Intensive Workloads\n\nNot all background jobs have the same resource profile.\n\nThe task-evaluation workers primarily wait for external VLM API responses, making them largely I/O-bound.\n\nIn contrast, the 3D hand-reconstruction pipeline performs substantial computation and can occupy CPU and memory resources for extended periods.\n\nRunning both workloads within a shared worker pool created a risk of resource contention. A single expensive hand-reconstruction job could delay otherwise lightweight evaluation requests.\n\nTo address this, I separated the workloads into dedicated queues and containers, each with independently configured CPU and memory limits.\n\nThis made resource consumption more predictable and prevented compute-intensive jobs from unnecessarily blocking the evaluation pipeline.\n\n# 4. Core System I: VLM-Based Task Readiness Evaluation\n\n## 4.1 Separating Observation from Judgment\n\nA straightforward approach would be to send a work video to a VLM and ask:\n\n*\"Can a humanoid robot perform this task?\"*\n\nThe problem is that a model can produce a plausible conclusion without providing sufficiently verifiable evidence.\n\nTo reduce this risk, I designed the evaluation pipeline around **two distinct stages**.\n\n**Stage 1 — Observation**\n\nThe model analyzes the video and describes what is visibly occurring, including relevant actions, environmental conditions, and task requirements.\n\n**Stage 2 — Verdict**\n\nThe model uses the previously generated observations to select an applicable criterion from a predefined evaluation specification.\n\nThe verdict is therefore grounded in an explicit observation record rather than generated as an unconstrained response to an open-ended question.\n\nThis separation does not eliminate model bias or observation errors, but it reduces the opportunity for the model to generate a conclusion first and construct a supporting explanation afterward.\n\nVerdicts are stored as structured codes representing categories such as:\n\n- Feasible\n- Conditionally Feasible\n- Infeasible\n- Insufficient Evidence\n- Not Applicable\n\nLanguage-specific labels are applied only at the presentation layer.\n\n![Two-stage evaluation: The system first generates observations, then maps those observations to predefined evaluation criteria. Only schema-validated results are persisted.](media/2026-11/tree-03-two-stage-en@2x.png)\n\n## 4.2 Treating Model Output as Untrusted Data\n\nOne of the principles behind TREE is that **a successful model response is not necessarily a valid result**.\n\nThe system requests structured outputs and validates them against strict schemas before persistence.\n\nValidation rejects:\n\n- Unexpected or undefined fields\n- Invalid values or data types\n- Missing required entries\n- Duplicate evaluation entries\n- Timestamps outside the video's duration\n\nI deliberately avoided silently repairing malformed outputs or inferring missing values from loosely structured text.\n\nDoing so could introduce additional ambiguity into a pipeline intended to produce auditable assessments.\n\nInstead, invalid responses cause the corresponding job to fail, with diagnostic information retained for investigation.\n\nThis makes failures explicit rather than allowing potentially incorrect evaluations to enter the database unnoticed.\n\n## 4.3 Connecting Every Verdict to Video Evidence\n\nA verdict is only useful if a reviewer can verify the evidence behind it.\n\nTREE associates each evaluation result with the relevant time intervals in the source video.\n\nThese intervals appear on an interactive timeline. Selecting an evidence segment moves the video player directly to the corresponding moment, allowing reviewers to compare the model's reasoning against the actual footage.\n\nAn early prototype exposed an important limitation.\n\nWhen evidence intervals were allowed to span large portions of a video, the model sometimes cited nearly the entire recording as justification for a single verdict.\n\nTechnically, the response contained a valid timestamp range. Practically, it provided little value for verification.\n\nI addressed this by imposing a maximum duration on individual evidence intervals while allowing multiple evaluation criteria to reference the same segment.\n\nThis preserved flexibility without sacrificing the granularity needed for meaningful review.\n\n## 4.4 Versioning Evaluation Specifications\n\nEvaluation criteria evolve as engineering requirements, robot capabilities, and operational assumptions change.\n\nIn TREE, modifying an evaluation criterion is treated as a **specification revision**, not simply an application code change.\n\nThe system maintains several layers of traceability:\n\n- **Versioned specifications.** Evaluation criteria can be edited through the application, with each saved revision creating a new version. Previous revisions can be restored.\n- **Execution provenance.** Every evaluation records the specification version, SHA-256 hash, model information, and original model requests and responses.\n- **Immutable evaluation records.** Stored verdicts are not modified or deleted directly. Human corrections are represented through additional review records.\n- **Specification separation.** Specifications and revision histories are managed independently across industries and languages.\n\nThis distinction matters because a change in verdict does not necessarily indicate that the underlying video or model has changed.\n\nIt may reflect an updated evaluation standard.\n\nWith versioned specifications and execution records, the system can investigate questions such as:\n\n*\"Why was this task classified as infeasible three months ago but conditionally feasible today?\"*\n\nRather than relying on memory or reconstructing previous configurations, reviewers can examine the exact criteria and evidence associated with each evaluation.\n\n## 4.5 Human Evaluation Without Model-Induced Bias\n\nI also implemented a workflow for comparing human assessments against model-generated verdicts.\n\nHuman evaluators can independently assess the same video using the same observation-and-verdict structure.\n\nDuring this process, the model's verdict is hidden.\n\nThe rationale is straightforward: exposing an evaluator to the model's conclusion beforehand can influence their judgment, even when they are asked to assess the video independently.\n\nEvaluations completed after viewing the model's verdict are recorded separately.\n\nThese independently collected human assessments provide a reference for measuring agreement, identifying disputed criteria, and understanding where the automated evaluation pipeline requires improvement.\n\n## 4.6 Asynchronous Execution and Recovery\n\n![Evaluation execution: The API acknowledges requests immediately, while workers process evaluation jobs asynchronously through the queue.](media/2026-11/tree-04-job-sequence-en@2x.png)\n\nTREE supports batch evaluations across multiple videos.\n\nInstead of maintaining execution state only in application memory, the system persists the execution plan and job states in PostgreSQL.\n\nWhen a preceding stage completes, the next stage can be scheduled automatically.\n\nIf a worker terminates unexpectedly, processing can resume from incomplete work rather than requiring the entire batch to restart.\n\nUsers can also cancel jobs that are already running.\n\n![Job lifecycle: Transient failures transition into retry states, while invalid model outputs are treated as explicit failures.](media/2026-11/tree-05-job-states-en@2x.png)\n\n# 5. Core System II: 3D Hand-Motion Reconstruction\n\nTask feasibility is not solely a question of whether a robot can navigate an environment or execute a sequence of actions.\n\nFor many manipulation tasks, another question is equally important:\n\n**\"How much dexterity does this task actually require?\"**\n\nUnderstanding the manipulation demands of real-world tasks can inform robotic hand design, capability requirements, and the collection of training data.\n\nTo investigate this, I built a pipeline that reconstructs human hand motion from video and extracts interpretable movement characteristics.\n\n![Hand-motion pipeline: Hands are detected and reconstructed in 3D at selected keyframes. Tracking and interpolation are then used to estimate intermediate motion and segment the resulting trajectories into actions.](media/2026-11/tree-06-hand-pipeline-en@2x.png)\n\n## 5.1 From Landmark Estimation to 3D Mesh Reconstruction\n\nThe initial implementation used MediaPipe, a relatively lightweight hand-landmark estimation framework with accessible licensing terms.\n\nIt performed adequately on well-lit third-person footage.\n\nReal-world field recordings, however, presented significantly more difficult conditions:\n\n- Workers frequently wore gloves.\n- Hands were partially or fully occluded by manipulated objects.\n- Egocentric cameras introduced motion and viewpoint instability.\n\nI compared the initial landmark estimator against WiLoR, a 3D hand-mesh reconstruction model that directly regresses parameters of the MANO hand model.\n\nOn the same egocentric recording featuring gloved hands, the landmark-based approach produced usable estimates for only **36% of frames**, with both hands successfully estimated in just **3%**.\n\nWiLoR improved those figures to **71% and 46%**, respectively.\n\n![Estimator comparison: Mesh-based reconstruction achieved substantially higher usable-frame coverage under occlusion and glove-related challenges.](media/2026-11/tree-07-estimator-compare-en@2x.png)\n\nAdditional testing on a separate video set showed further improvements.\n\nThe usable-frame rate increased from approximately 40% with the original estimator to 98–99% after switching to the mesh-reconstruction approach.\n\nThese measurements came from different evaluation sets, so they should not be interpreted as directly comparable benchmark results.\n\nTo avoid coupling the rest of the system to a specific estimator, I implemented a common interface that allows reconstruction models to be replaced without restructuring downstream processing.\n\nEach analysis record also retains information about the model used and its associated license.\n\n## 5.2 Running 3D Reconstruction Without a GPU\n\nThe production server did not have a GPU.\n\nThis imposed a substantial constraint on a pipeline involving neural network inference and 3D reconstruction.\n\nI made several implementation choices to accommodate the available hardware.\n\n**CPU-specific dependencies**\n\nThe pipeline uses a CPU-only PyTorch build, with dependencies pinned in a separate lockfile to keep the execution environment reproducible.\n\n**Reproducible model artifacts**\n\nModel weights are packaged into the container image with fixed versions and SHA-256 checksums.\n\nThis ensures that deployments load the intended model artifacts rather than downloading potentially different weights at runtime.\n\n**Keyframe-based inference**\n\nInstead of running the reconstruction model on every video frame, inference is performed on selected keyframes.\n\nIntermediate positions are estimated through tracking and interpolation, reducing the number of expensive model executions.\n\n**Dedicated processing resources**\n\nHand reconstruction runs in a separate worker container with its own queue and CPU and memory limits.\n\nThis prevents the computational demands of reconstruction from interfering with the main evaluation service.\n\n## 5.3 Turning 3D Trajectories into Interpretable Actions\n\nRaw 3D joint coordinates are useful computationally, but they are not particularly meaningful to a human reviewer.\n\nThe next step was to transform those trajectories into recognizable manipulation actions.\n\nI implemented motion segmentation around basic action primitives, including:\n\n- Reach\n- Grasp\n- Power Grasp\n- Transfer\n- Rotate\n- Manipulate\n- Hold\n- Release\n\nThe pipeline also identifies repeated motion cycles and recurring patterns, or *motifs*, within a sequence.\n\nResults are presented through hand-specific timelines, left- and right-hand usage metrics, bimanual coordination patterns, and a 3D viewer that renders both hands in a shared coordinate system.\n\nSelecting a segment on the action timeline navigates the source video to the corresponding frame.\n\nThis allows reviewers to move between quantitative motion data and the original physical action without losing context.\n\n## 5.4 Modeling Hand–Object Interaction\n\nHand movement alone does not fully explain manipulation difficulty.\n\nConsider two tasks that both involve grasping an object.\n\nPicking up a cardboard box and picking up a flexible plastic bag may involve similar high-level actions, but their manipulation requirements are substantially different.\n\nThe properties of the object matter.\n\nTo incorporate this information, I added an object-analysis stage.\n\nA VLM estimates attributes such as object category and approximate size from video segments where hand–object contact occurs.\n\nThese attributes are then passed through a **rule-based classification system**.\n\nThe classifier evaluates predefined rules in priority order and assigns the object to the first matching category.\n\nEach category is associated with difficulty attributes such as:\n\n- Deformability\n- Geometry\n- Size\n- Weight\n- Friction\n- Fragility\n\nWhen the available information is insufficient, the system leaves the classification unresolved rather than forcing an unsupported result.\n\n![Rule-based object classification: Rules are evaluated in priority order, with the first applicable rule determining the category. Insufficient evidence results in an unresolved classification.](media/2026-11/tree-08-object-rules-en@2x.png)\n\nThe decision to use deterministic rules for final categorization was intentional.\n\nThe VLM is responsible for estimating observable attributes, while the rule engine determines how those attributes map to a category.\n\nThis separation offers several advantages.\n\nRules can be modified through the application, every revision is recorded, and previously analyzed objects can be reclassified when the criteria change without making additional model calls.\n\nI also integrated recognized objects into the shared 3D hand visualization.\n\nI considered introducing additional segmentation and depth-estimation models to improve spatial reconstruction.\n\nHowever, these models would have introduced substantial per-frame computation on a CPU-only server.\n\nBecause much of the spatial information required by the application could already be derived from the hand estimates, I implemented the visualization using the geometric information available from the existing pipeline.\n\nThis was a deliberate trade-off between spatial fidelity, computational cost, and operational complexity.\n\n## 5.5 Selecting Representative Motions Across Workers\n\nDifferent workers often perform the same task in different ways.\n\nSome move quickly, others more slowly. Even when manipulating identical objects, they may use different motion sequences.\n\nComparing their performances requires more than aligning videos by elapsed time.\n\nIf trajectories are aligned purely by timestamps, corresponding actions may occur at different positions in the sequence.\n\nInstead, I aligned performances using the order of **atomic actions**, or the smallest action units represented in the motion pipeline.\n\nOnce comparable sequences were aligned, I selected a representative performance using a **medoid-based approach**.\n\nA medoid is an actual observation that is most representative of the other observations in a group, according to the chosen distance metric.\n\nI preferred this over generating an average trajectory.\n\nAn averaged trajectory may produce a motion that no worker actually performed.\n\nA medoid, by contrast, preserves a real execution that can be inspected directly in the original video.\n\n![Motion matrix: Performances are aligned by atomic action order, and a representative observed execution is selected for each comparable group.](media/2026-11/tree-09-motion-matrix-en@2x.png)\n\n# 6. Production Infrastructure and Deployment\n\nBeyond the model pipelines, a significant portion of the engineering work involved making the system reliable enough for continuous internal use.\n\n## Deployment Pipeline\n\nI implemented a container-based deployment workflow using Docker and Kamal.\n\nThe CI pipeline runs tests and type checks before building application images.\n\nDuring deployment, database migrations are applied before traffic is switched to containers that pass health checks.\n\nThis approach minimizes service disruption while keeping the deployment process repeatable.\n\n![Deployment workflow: Only images built from code that passes the configured validation checks are deployed to the production server.](media/2026-11/tree-10-deploy-en@2x.png)\n\n## Database Schema Evolution\n\nAs the system evolved, I applied more than 80 database migrations against the production database.\n\nThis required maintaining compatibility between changing application requirements and data that was already being used operationally.\n\n## Network Access and Security\n\nThe service is not exposed directly to the public internet.\n\nAccess is restricted to the company's private network, reducing the externally accessible surface area of the application.\n\n## Large Video Handling\n\nThe system supports resumable uploads so interrupted transfers can continue without restarting from the beginning.\n\nWhen source videos already exist in another internal storage system, TREE references those assets rather than creating unnecessary copies.\n\n## CI Cost Optimization\n\nAs CI usage began exceeding the allocated budget, I reviewed the execution conditions and removed redundant runs.\n\nThe resulting pipeline was configured to avoid duplicate executions for the same commit.\n\n## Debugging a Production Connectivity Failure\n\nOne operational incident involved the server periodically becoming unreachable.\n\nI investigated the issue through system logs and resource usage metrics.\n\nThe analysis showed that the private-network daemon's memory consumption was increasing by more than 1 GB per day before the process was eventually terminated by the operating system.\n\nTo address the issue, I disabled the feature responsible for the memory growth, introduced memory limits for the affected process, and established an alternative access path.\n\nThe incident reinforced the importance of treating supporting infrastructure components—not just the application itself—as potential sources of production failure.\n\n# 7. The Upstream System: Video Data Engineering\n\nTREE depends on video data collected and organized through an internal video data engine.\n\nBefore developing TREE, I also contributed to building this upstream system.\n\nMy work included several components.\n\n## Resumable Multipart Uploads\n\nI implemented browser-to-object-storage multipart uploads with parallel part transfers.\n\nFailed parts are retried using exponential backoff, and interrupted uploads can resume by skipping parts that have already been transferred successfully.\n\nThis was particularly important for handling large field recordings over unreliable connections.\n\n## Automated Segmentation of Long Videos\n\nFor recordings exceeding 50 minutes, I implemented a pipeline that divides videos into smaller intervals and extracts frames in parallel.\n\nA VLM then proposes task-level video segments, which human reviewers can inspect and finalize.\n\n## Segmentation Review Pipeline\n\nI developed a workflow that uses object-detection bounding boxes as prompts for SAM to generate segmentation masks.\n\nSAM 2 then propagates the masks across subsequent video frames.\n\nThe system also provides an interface for human reviewers to inspect and correct the generated results.\n\n## Video Playback Optimization\n\nTo avoid relying on the original 4K footage for routine playback, I introduced separately encoded playback assets.\n\nI also adjusted keyframe intervals to improve seeking performance when navigating between task segments.\n\n## Backend Refactoring and Infrastructure\n\nI refactored routing and business logic that had previously been concentrated in a single file into a layered backend structure.\n\nI also helped introduce standardized container configurations, CI image builds, and scheduled background tasks.\n\nThis work provided practical experience with the upstream data infrastructure that TREE would eventually depend on.\n\n# 8. Remaining Engineering Challenges\n\nDespite the progress made, several problems remain unresolved.\n\n## 8.1 Reconstruction Throughput\n\nCPU-based 3D hand reconstruction remains significantly slower than the target processing speed.\n\nAlthough keyframe sampling and resource isolation improve operational efficiency, reaching the desired throughput will likely require GPU-backed inference.\n\n## 8.2 Hand Tracking and Identity Consistency\n\nWhen multiple people appear in a video, the tracking pipeline can occasionally associate a bystander's hand trajectory with the primary worker.\n\nImproving identity association and temporal tracking consistency is necessary before relying more heavily on the reconstructed trajectories for downstream analysis.\n\n## 8.3 Establishing Reliable Evaluation Ground Truth\n\nI am measuring agreement between automated verdicts and human assessments.\n\nHowever, human evaluators do not always agree with one another.\n\nThis introduces a deeper challenge: a human-generated verdict is not automatically a definitive ground truth.\n\nImproving the evaluation framework therefore requires more than increasing model–human agreement.\n\nIt also requires clearer criteria, better handling of ambiguous observations, and a consistent process for resolving disagreements between evaluators.\n\nThese issues remain active areas of development.\n\n# 9. Technology Stack\n\n**Languages & Frameworks**\n\nPython, FastAPI, Pydantic, SQLAlchemy, Alembic, TypeScript, Next.js, React\n\n**Data & Storage**\n\nPostgreSQL, PostgreSQL-backed job queues, object storage, resumable uploads\n\n**AI & Computer Vision**\n\nMultimodal VLMs, WiLoR, MANO, MediaPipe, SAM, SAM 2, YOLO\n\n**Video Processing**\n\nFFmpeg, keyframe sampling, motion tracking, temporal interpolation\n\n**Infrastructure & Deployment**\n\nDocker, Kamal, CI pipelines, cloud compute, private networking\n\n# 10. Closing Thoughts\n\nBuilding TREE involved more than integrating a vision-language model into an application.\n\nThe central challenge was designing a system that could translate uncertain model outputs into structured, reviewable engineering assessments.\n\nThat required separating observation from judgment, preserving evaluation provenance, connecting verdicts to source evidence, and incorporating human review into the workflow.\n\nThe 3D hand-motion pipeline introduced a different set of constraints: imperfect real-world footage, limited computational resources, and the difficulty of translating geometric data into meaningful descriptions of physical manipulation.\n\nAcross both systems, I found that the most consequential engineering decisions were often not about selecting the most capable model.\n\nThey were about deciding **what the model should be responsible for, what should remain deterministic, and how the system should behave when the available evidence is incomplete**.\n\nTREE is still evolving, but the work has given me a much deeper appreciation for the gap between demonstrating an AI capability and building an operational system around it.\n\nIn physical AI, that gap matters. A plausible prediction is not the same as a validated capability, and an impressive model output is only useful when it can support a real engineering decision.",
              "_id": "tree01"
            },
            {
              "title": "What Is an Ontology?",
              "date": "2026-09-06",
              "tags": [],
              "cover": "media/2026-09/1788673275576-cover-codex-image-sep-6-2026-02-39-55-pm.png",
              "body": "Lately the word “ontology” keeps coming up at work. It is a concept that has been gaining ground quickly, not only in the data industry but across the AI ecosystem more broadly. Watching Palantir insist, again and again, that building an ontology is its core competitive advantage made me curious. What exactly is an ontology, and why does it matter to today’s AI systems?\n\nIt has been four months since I started interning at a Physical AI startup. Building automation tools myself and putting them to work in the field has recently made the meaning of an ontology far more concrete than it used to be — because I have felt firsthand that simply collecting and storing data is not enough to understand real work, let alone automate it.\n\nBy its dictionary definition, an ontology is a system that represents the things and concepts that exist, and the relationships between them, in a form a computer can understand and process. Put simply, it defines the objects that make up the real world and builds a single structure out of what properties each one has and how they connect to one another.\n\nTake just one person — me — and you can already derive a great deal of information. The places I have lived, my family, my school and major, my job, my interests, my friends, my hobbies, my goals: all of it describes me. At first glance this might look like the work of listing every such fact without omission. But the heart of an ontology is not in gathering a lot of information. It is in classifying each piece against a common standard and structuring the relationships and context between them.\n\nIf I define “me” as a single object, then birthplace, major, occupation and interests become my properties. Penn State is the school I attend, Computer Science is the subject I study, and RLWRLD is the company I work at. Running and triathlon are hobbies, and they connect to personal goals. Seen this way, each piece of information does not stand on its own: it is joined into one context through relationships and actions such as “attends”, “majors in”, “works at” and “trains”.\n\nWorking through this idea reminded me of Class and Object, which I first met in my sophomore year while learning object-oriented programming. The most basic explanation I was taught back then was that a Class is a blueprint defining an object’s properties and behaviors, while an Object is an actual individual thing created from that blueprint.\n\nA “Person” class, for instance, might have properties such as name, birthplace, school and workplace, and behaviors such as study, work and run. An object named “Minjoon” then fills each of those properties with real values: Penn State for school, RLWRLD for workplace, running for hobby.\n\nObject-oriented programming and ontologies are not, of course, the same thing. Object-oriented programming focuses on defining the structure and behavior of the objects that make up software, whereas an ontology also expresses what real-world things mean and what relationships they hold with one another. If Class and Object are the starting point for representing individual things inside a computer, an ontology is closer to a way of connecting those things back together to reconstruct a world.\n\nWork inside a company is not so different. An employee belongs to a team, a team owns projects, and a project connects to a client. Projects consume data and equipment, and out of them come analyses and decisions. Where a conventional database concentrates on storing employee, project and client information in separate tables, an ontology also expresses what those things mean within the actual work and how they act on one another.\n\nPalantir’s ontology is likewise closer to a structure that defines core objects and their properties, the links between objects, and the actions that can be performed on them, all together. You could define “robot”, “task”, “video” and “assessment result” as objects, then connect which task a given video records, which robot capabilities that task requires, and which deployment decision an assessment result leads to. Palantir’s own documentation describes the ontology as a graph expressing object types and properties, links between objects, and the actions available on them.\n\nIn the end, an ontology is not a tidy way of classifying data. It is a way of giving scattered data real-world meaning and relationships, so that a computer can understand the context of the work. And the more AI moves beyond answering questions to actually understanding, judging and acting on an organization’s work, the more that structure matters.",
              "_id": "ak3019"
            }
          ],
          "_id": "h6i7d9"
        }
      ]
    },
    {
      "id": "hobbies",
      "label": "Running",
      "blocks": [
        {
          "type": "races",
          "title": "Racing",
          "races": [
            {
              "name": "Chuncheon Marathon",
              "date": "2025-10-26",
              "distance": "full",
              "km": "",
              "time": "3:47:18",
              "pace": "",
              "location": "",
              "note": "",
              "map": "media/2026-09/1788584801014-course-img.png",
              "media": [
                {
                  "type": "image",
                  "src": "media/2026-09/1788586923124-9d5e54c3-2ac3-4708-b384-b3d9d7533aae-4-5.jpeg",
                  "alt": ""
                },
                {
                  "type": "image",
                  "src": "media/2026-09/1788588100176-989854ac-430c-48af-b901-1606b2f55092-4-5.jpeg",
                  "alt": ""
                }
              ],
              "_id": "ak200p"
            },
            {
              "name": "Saint-Germain-en-Laye 20K",
              "date": "2025-05-18",
              "distance": "other",
              "km": "20",
              "time": "1:52:43",
              "pace": "",
              "location": "Saint-Germain-en-Laye, France",
              "note": "",
              "map": "media/2026-09/1788673536449-975e7ed2-32f6-4c7e-84fa-74cc5eb9962a-4-5.jpeg",
              "media": [
                {
                  "type": "image",
                  "src": "media/2026-09/1788673536449-975e7ed2-32f6-4c7e-84fa-74cc5eb9962a-4-5.jpeg",
                  "alt": ""
                },
                {
                  "type": "image",
                  "src": "media/2026-09/1788673548998-836a371e-780c-4a9a-a00a-39ab7c076258-1-1.jpeg",
                  "alt": ""
                },
                {
                  "type": "image",
                  "src": "media/2026-09/1788673610496-464ae637-2e34-4a87-9aeb-ae163d52cf87-1-1.jpeg",
                  "alt": ""
                }
              ],
              "_id": "ak200q"
            },
            {
              "name": "Chuncheon Lakeside Marathon",
              "date": "2025-06-15",
              "distance": "half",
              "km": "",
              "time": "2:07:24",
              "pace": "",
              "location": "Chuncheon, Gangwon",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200r"
            },
            {
              "name": "Marvel Run",
              "date": "2025-09-14",
              "distance": "half",
              "km": "",
              "time": "1:44:49",
              "pace": "",
              "location": "",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200s"
            },
            {
              "name": "Sports Seoul Half Marathon",
              "date": "2025-11-30",
              "distance": "half",
              "km": "",
              "time": "1:52:28",
              "pace": "",
              "location": "Seoul",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200t"
            },
            {
              "name": "Seoul MBN Half Marathon",
              "date": "2025-11-16",
              "distance": "half",
              "km": "",
              "time": "1:36:30",
              "pace": "",
              "location": "Seoul",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200u"
            },
            {
              "name": "Seoul Marathon 10K",
              "date": "",
              "distance": "10k",
              "km": "",
              "time": "45:03",
              "pace": "",
              "location": "Seoul",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200v"
            },
            {
              "name": "The Race Seoul",
              "date": "2026-04-05",
              "distance": "half",
              "km": "",
              "time": "1:37:00",
              "pace": "",
              "location": "Seoul",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200w"
            },
            {
              "name": "Seoul Half Marathon",
              "date": "2026-04-26",
              "distance": "half",
              "km": "",
              "time": "1:36:00",
              "pace": "",
              "location": "Seoul",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200x"
            },
            {
              "name": "Trail Running 23K",
              "date": "2026-06-07",
              "distance": "other",
              "km": "23",
              "time": "4:15:00",
              "pace": "",
              "location": "",
              "note": "",
              "map": "",
              "media": [],
              "_id": "ak200y"
            }
          ],
          "_id": "iei1ls"
        }
      ]
    }
  ]
};
