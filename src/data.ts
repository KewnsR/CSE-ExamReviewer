export type SubjectId = "verbal" | "numerical" | "analytical" | "general" | "clerical";
export type Difficulty = "Easy" | "Intermediate" | "Difficult";

export type Subject = {
  id: SubjectId;
  name: string;
  description: string;
  icon: string;
  topics: string[];
};

export type Lesson = {
  title: string;
  explanation: string;
  example: string;
  mistake: string;
  tip: string;
};

export type Question = {
  id: string;
  subject: SubjectId;
  topic: string;
  prompt: string;
  answer: string;
  choices: string[];
  explanation: string;
  difficulty: Difficulty;
};

export type Flashcard = {
  id: string;
  subject: SubjectId;
  term: string;
  definition: string;
};

export const subjects: Subject[] = [
  {
    id: "verbal",
    name: "Verbal Ability",
    description: "Vocabulary, grammar, sentence logic, and reading.",
    icon: "Aa",
    topics: ["Vocabulary in context", "Synonyms and antonyms", "Grammar and usage", "Sentence completion", "Reading comprehension", "Paragraph organization", "Subject-verb agreement", "Pronouns and modifiers", "Context clues", "Clear, concise writing"],
  },
  {
    id: "numerical",
    name: "Numerical Ability",
    description: "Arithmetic, fractions, percentages, patterns, and problems.",
    icon: "+",
    topics: ["Whole-number operations", "Fractions and decimals", "Percentages", "Ratio and proportion", "Averages", "Number sequences", "Basic algebra", "Word problems", "Estimation and checking", "Rates and unit conversion"],
  },
  {
    id: "analytical",
    name: "Analytical Ability",
    description: "Reasoning, patterns, analogies, and careful inference.",
    icon: "◇",
    topics: ["Logical reasoning", "Number patterns", "Letter patterns", "Analogies", "Logical sequences", "Assumptions", "Conclusions", "Conditional logic", "Data interpretation", "Cause and effect"],
  },
  {
    id: "general",
    name: "General Information",
    description: "Constitution, government, history, and civic knowledge.",
    icon: "◎",
    topics: ["1987 Constitution", "Branches of government", "Executive branch", "Legislative branch", "Judicial branch", "Local government", "Philippine history", "Public service values", "Environmental protection", "Civic participation"],
  },
  {
    id: "clerical",
    name: "Clerical Ability",
    description: "Filing, spelling, records, and detail checking.",
    icon: "▤",
    topics: ["Alphabetical filing", "Numerical filing", "Dictionary order", "Spelling accuracy", "Word arrangement", "Filing rules", "Name indexing", "Record organization", "Attention to detail", "Proofreading"],
  },
];

const lessonNotes: Record<SubjectId, [string, string, string, string][]> = {
  verbal: [
    ["Use surrounding words and the whole sentence to infer an unfamiliar word. Contrast words such as “although” and “however” signal that ideas may differ.", "The trail was arduous; after hours of climbing, the hikers were exhausted. “Arduous” means difficult and tiring.", "Choosing a familiar meaning without checking how the word works in the sentence.", "Replace the unknown word with your best guess and reread the sentence."],
    ["A synonym has a similar meaning; an antonym has an opposite meaning. The relationship must fit the word's use in context.", "“Brief” and “concise” are similar. “Brief” and “lengthy” are opposites.", "Treating words as interchangeable when their meanings only overlap in some contexts.", "Check the part of speech and sentence before choosing."],
    ["Standard written English uses consistent verb forms, clear pronoun references, and complete sentences.", "Each applicant submits a form. “Each” is singular, so the verb is “submits.”", "Matching a verb to a nearby noun instead of its actual subject.", "Find the subject first, then check whether the verb agrees."],
    ["A completion must fit both grammar and the relationship between ideas. Signal words reveal cause, contrast, or addition.", "The route was long; therefore, the group left early. “Therefore” signals a result.", "Selecting a word that sounds plausible but reverses the intended relationship.", "Identify the connector's job before looking at choices."],
    ["The main idea is the central point supported by details. It is broader than any one example and more specific than a vague topic label.", "If a passage gives several ways to conserve water, its main point is water conservation.", "Choosing an interesting detail instead of the point that unifies the passage.", "Ask what the author mainly wants you to understand."],
    ["A clear paragraph introduces a subject, develops it with connected details, and ends with a result or conclusion.", "“As a result” normally follows the cause it refers to.", "Ordering sentences without tracking references such as “this” or “they.”", "Mark references and transition words, then build the logical chain."],
    ["A verb agrees with its grammatical subject, not with a noun inside a modifying phrase.", "The list of required documents is on the desk. The subject is “list.”", "Letting a plural noun inside an “of” phrase control the verb.", "Temporarily remove phrases between the subject and verb."],
    ["A pronoun should agree with its antecedent and make its reference unmistakable.", "“Mara told Liza that she had won” is unclear because “she” could mean either person.", "Assuming a pronoun's reference is obvious when two nouns could fit.", "Replace the pronoun with the intended noun if the sentence is unclear."],
    ["Context clues include definitions, examples, contrasts, and cause-and-effect details.", "Unlike his gregarious sister, Noel preferred quiet evenings alone. “Gregarious” means sociable.", "Focusing on one neighboring word while ignoring a contrast signal.", "Look for “unlike,” “but,” examples, and explanations."],
    ["Concise writing keeps the full meaning while removing unnecessary repetition and wordiness.", "“At this point in time” can usually be shortened to “now.”", "Removing a word that carries an important qualification or relationship.", "Keep the essential meaning and remove only repeated ideas."],
  ],
  numerical: [
    ["Use order of operations: parentheses, exponents, multiplication/division, then addition/subtraction.", "For 18 − 3 × 4, multiply first: 18 − 12 = 6.", "Performing every operation strictly from left to right.", "Estimate first, then check each operation in the correct order."],
    ["A fraction represents division of its numerator by its denominator. Divide to get a decimal; multiply by 100 to get a percent.", "3/4 = 3 ÷ 4 = 0.75 = 75%.", "Adding denominators when adding fractions with unlike denominators.", "Find a common denominator before adding or subtracting."],
    ["Percent means per hundred. To find p% of a quantity, multiply the quantity by p/100.", "20% of 150 = 0.20 × 150 = 30.", "Using the percent as a whole number instead of a decimal.", "Convert the percent to a decimal and check the result's size."],
    ["A ratio compares quantities. Equivalent ratios are found by scaling both terms by the same nonzero value.", "If 2 notebooks cost ₱30, 6 notebooks cost 3 × ₱30 = ₱90.", "Changing only one term of a ratio.", "Keep units consistent and scale both parts together."],
    ["The arithmetic mean equals the sum of the values divided by the number of values.", "The mean of 4, 7, and 10 is (4 + 7 + 10) ÷ 3 = 7.", "Dividing by the sum instead of by how many values there are.", "Count the observations carefully before dividing."],
    ["Compare differences, ratios, and alternating subsequences to identify a repeatable rule.", "In 5, 9, 13, 17, each term increases by 4, so the next is 21.", "Assuming every sequence uses addition when the differences do not support it.", "Write the differences between terms before guessing."],
    ["An equation stays balanced when the same operation is applied to both sides. Undo operations in reverse order.", "For 3x + 5 = 20, subtract 5, then divide by 3: x = 5.", "Changing one side without applying the same operation to the other.", "Substitute the answer back into the original equation."],
    ["Identify what is known, what is asked, and which relationship connects them. Define an unknown before calculating.", "A ₱500 item discounted by ₱50 has a sale price of ₱450.", "Calculating with every number before deciding what the question asks.", "Write a short equation and label units."],
    ["Estimation gives a quick check on magnitude. Exact calculations should be consistent with a reasonable estimate.", "49 × 21 is near 50 × 20 = 1,000.", "Accepting an answer with an incorrect scale or unit.", "Round numbers first for a check, then compute exactly."],
    ["A rate compares quantities with different units. Convert units before comparing or combining rates.", "120 kilometers in 2 hours is 60 kilometers per hour.", "Mixing minutes and hours in one calculation without conversion.", "Write units beside each quantity and convert deliberately."],
  ],
  analytical: [
    ["A conclusion must follow from the stated facts. Do not add information that seems likely but was not provided.", "All licensed drivers in a group passed a vision test. Lito is in the group, so Lito passed.", "Treating a plausible assumption as a fact.", "Use only the statements in the question."],
    ["Look at differences, ratios, and alternating subsequences to identify a number rule.", "3, 6, 9, 12 increases by 3 each time; the next term is 15.", "Choosing a rule that fits only one pair of terms.", "Verify the rule across every transition."],
    ["Letters can move through the alphabet by a fixed or alternating number of places.", "A, C, E, G advances two positions each time; the next is I.", "Forgetting that letters wrap around after Z when needed.", "Write alphabet positions if the pattern is unclear."],
    ["An analogy compares relationships, not just similar-looking words. State the relationship in a short phrase.", "Bird is to nest as bee is to hive: animal and home.", "Choosing an option that relates to only one word.", "Complete the pair's relationship in words first."],
    ["A logical sequence respects dependencies: prerequisites come before actions that rely on them.", "Prepare ingredients before mixing them; mixing precedes baking.", "Ordering actions by familiarity rather than dependency.", "Ask whether each step can happen before the next."],
    ["An assumption is an unstated idea that must be true for an argument's reasoning to work.", "A plan to add a bus route assumes passengers will use it.", "Confusing supporting evidence with the hidden link in an argument.", "Ask what must be true for the recommendation to work."],
    ["A valid conclusion is supported by facts and does not claim more than the evidence allows.", "Some clerks are supervisors does not prove all clerks are supervisors.", "Turning “some” into “all.”", "Preserve qualifiers such as some, all, none, and may."],
    ["“If P, then Q” guarantees Q when P is true. It does not guarantee P when Q is true.", "If urgent, a file is labeled red. A red label alone does not prove urgency.", "Reversing a conditional statement without evidence.", "Write P → Q and avoid assuming Q → P."],
    ["Compare the requested values carefully, including units, labels, totals, and changes.", "The largest monthly value is not necessarily the largest month-to-month increase.", "Answering a nearby but different question.", "Restate the quantity being compared before calculating."],
    ["An event happening earlier does not by itself prove it caused a later event.", "A power outage may explain a stopped machine if the machine needs power.", "Assuming that an earlier event always caused a later one.", "Check whether the proposed cause could reasonably produce the effect."],
  ],
  general: [
    ["The 1987 Constitution is the country's fundamental law. It sets out government structure, rights, and guiding principles.", "Article III contains the Bill of Rights.", "Confusing constitutional principles with ordinary agency procedures.", "Check the article or institution named; consult the constitutional text."],
    ["The national government has legislative, executive, and judicial branches, with distinct roles and checks.", "Congress makes laws; the President executes laws; courts interpret laws.", "Assuming one branch can perform every function without limits.", "Match each function to its branch."],
    ["The executive branch implements and administers laws. The President heads this branch.", "National departments carry out policies within their mandates.", "Confusing law implementation with lawmaking.", "Ask whether the task is to make, implement, or interpret a law."],
    ["The Philippine Congress is bicameral: it consists of the Senate and House of Representatives.", "A bill is considered through the legislative process in both chambers.", "Calling Congress a single-chamber legislature.", "Remember both chambers and their distinct composition."],
    ["The judicial branch interprets law and resolves justiciable controversies. The Supreme Court is the highest court.", "Courts decide cases; they do not replace the legislature's role in enacting statutes.", "Treating a court opinion as an administrative service.", "Distinguish interpreting law from implementing it."],
    ["Local government units include provinces, cities, municipalities, and barangays.", "A barangay is the basic political unit recognized by the Local Government Code.", "Assuming local units have identical responsibilities.", "Use the Local Government Code and official local sources for current details."],
    ["Philippine history is best understood through its events, institutions, and the changes that followed them.", "The 1898 declaration of independence is an important historical event.", "Treating a date or event as isolated from its context.", "Use reliable historical and primary sources."],
    ["Public service is a public trust. Officials are expected to serve with responsibility, integrity, loyalty, and efficiency.", "Republic Act No. 6713 sets standards for ethical conduct in public service.", "Thinking public service is only about following tasks, not ethics.", "Consult the law itself for complete standards."],
    ["Environmental protection combines conservation, pollution prevention, and responsible resource use.", "Reusing suitable items can reduce the waste generated.", "Assuming one action solves every environmental problem.", "Check local guidance and consider prevention as well as cleanup."],
    ["Civic participation includes informed engagement with public institutions and community issues.", "Citizens can use official information and lawful participation channels.", "Relying on unverified posts for official rules.", "Check the responsible agency's official publication and date."],
  ],
  clerical: [
    ["Alphabetical filing compares names from the first letter onward. If the first part matches, continue to the next letter.", "“Cruz, Ana” comes before “Cruz, Ben” because Ana precedes Ben.", "Sorting by the last letter or by how familiar a name looks.", "Compare one character at a time from the beginning."],
    ["Numerical filing compares numeric value, not the number of characters in a label.", "File 18 comes before file 103 because 18 is less than 103.", "Sorting by digit count instead of numeric value.", "Remove formatting mentally and compare the underlying numbers."],
    ["Dictionary order compares letters in sequence. A shorter word comes first when it is a complete beginning of a longer word.", "“Car” comes before “cargo.”", "Looking only at word length.", "Stop at the first differing letter; otherwise place the shorter entry first."],
    ["Proofreading checks the exact letter sequence rather than relying on how a word sounds.", "“Separate” is spelled s-e-p-a-r-a-t-e.", "Rushing through familiar words and overlooking transposed letters.", "Compare the written word against a trusted dictionary."],
    ["Word arrangement requires a consistent comparison rule, such as alphabetical order or a specified category.", "Alphabetical order: apple, banana, pear.", "Switching from alphabetical order to another grouping halfway through.", "Confirm the requested rule before sorting."],
    ["A filing system uses consistent rules for titles, punctuation, and names. Follow the rule set given in the task.", "If told to ignore punctuation, compare letters and numbers rather than commas.", "Assuming one filing convention applies to every system.", "Read the instructions first; local policies may differ."],
    ["An index entry must preserve identifying information and follow the specified order for surnames and given names.", "“Dela Cruz, Maria” is commonly indexed under D, but follow the system's stated rule.", "Reordering names without checking the indexing convention.", "Use the exact convention supplied for the filing task."],
    ["Records are easier to retrieve when they have consistent labels, dates, and locations.", "A consistent date format makes chronological sorting more reliable.", "Mixing date formats that can be read in more than one way.", "Use clear labels and follow retention and privacy policies."],
    ["Accuracy improves when similar-looking entries are compared deliberately against the source.", "5081 differs from 5801 even though both use the same digits.", "Scanning only the first or last character.", "Check the entire identifier, one character at a time."],
    ["Proofreading compares the final entry with its source for omissions, spelling, and transposed details.", "Compare each field—name, date, and reference number—separately.", "Checking only grammar while ignoring numbers and names.", "Use a field-by-field checklist and verify against the original."],
  ],
};

export const lessons: Record<SubjectId, Lesson[]> = Object.fromEntries(
  subjects.map((subject) => [
    subject.id,
    subject.topics.map((topic, index) => {
      const note = lessonNotes[subject.id][index];
      return { title: topic, explanation: note[0], example: note[1], mistake: note[2], tip: note[3] };
    }),
  ]),
) as Record<SubjectId, Lesson[]>;

const makeQuestion = (
  subject: SubjectId,
  topic: string,
  prompt: string,
  answer: string | number,
  wrong: (string | number)[],
  explanation: string,
  index: number,
): Question => ({
  id: `${subject}-${index}`,
  subject,
  topic,
  prompt,
  answer: String(answer),
  choices: [String(answer), ...wrong.map(String)],
  explanation,
  difficulty: index % 3 === 0 ? "Easy" : index % 3 === 1 ? "Intermediate" : "Difficult",
});

function numericalQuestion(n: number): Question {
  const k = n + 1;
  const topicIndex = n % 10;
  const topic = subjects[1].topics[topicIndex];
  const x = 18 + k;
  const y = 2 + (k % 5);
  const z = 4 + (k % 4);
  const numericPrompts: (() => Omit<Question, "id" | "subject" | "difficulty" | "choices">)[] = [
    () => {
      const value = x - y * z;
      return { topic, prompt: `Evaluate ${x} − ${y} × ${z}.`, answer: String(value), explanation: `Multiply first: ${y} × ${z} = ${y * z}; then subtract to get ${value}.` };
    },
    () => {
      const numerator = 2 + (k % 5);
      return { topic, prompt: `What is ${numerator}/${numerator * 2} written as a decimal?`, answer: "0.5", explanation: `${numerator}/${numerator * 2} simplifies to 1/2, which is 0.5.` };
    },
    () => {
      const percent = 10 + (k % 8) * 5;
      const amount = 80 + k * 5;
      const value = (amount * percent) / 100;
      return { topic, prompt: `What is ${percent}% of ${amount}?`, answer: String(value), explanation: `Convert ${percent}% to ${percent / 100}, then multiply by ${amount}.` };
    },
    () => {
      const unit = 15 + k;
      const count = 2 + (k % 4);
      const target = count * 3;
      return { topic, prompt: `${count} folders cost ₱${unit * count}. At the same rate, how much do ${target} folders cost?`, answer: `₱${unit * target}`, explanation: `One folder costs ₱${unit}. Multiply by ${target} to get ₱${unit * target}.` };
    },
    () => {
      const values = [4 + k, 8 + k, 12 + k];
      const value = 8 + k;
      return { topic, prompt: `What is the average of ${values.join(", ")}?`, answer: String(value), explanation: `Add the values (${values.reduce((sum, current) => sum + current, 0)}) and divide by 3.` };
    },
    () => {
      const first = 2 + (k % 13);
      const step = 2 + (k % 7);
      const value = first + step * 4;
      return { topic, prompt: `What number comes next? ${first}, ${first + step}, ${first + 2 * step}, ${first + 3 * step}, __`, answer: String(value), explanation: `The sequence increases by ${step} each time.` };
    },
    () => {
      const value = 2 + (k % 12);
      const multiplier = 2 + (k % 4);
      const add = 3 + (k % 7);
      const right = multiplier * value + add;
      return { topic, prompt: `Solve for x: ${multiplier}x + ${add} = ${right}.`, answer: String(value), explanation: `Subtract ${add}, then divide by ${multiplier}; x = ${value}.` };
    },
    () => {
      const price = 100 + k * 10;
      const discount = 10 + (k % 5) * 5;
      const value = (price * (100 - discount)) / 100;
      return { topic, prompt: `A ₱${price} item is discounted by ${discount}%. What is its sale price?`, answer: `₱${value}`, explanation: `Subtract the ${discount}% discount from ₱${price} to get ₱${value}.` };
    },
    () => {
      const a = 31 + k;
      const b = 20 + k;
      const value = Math.round((a * b) / 100) * 100;
      return { topic, prompt: `Which is the closest estimate for ${a} × ${b}?`, answer: String(value), explanation: `Round to nearby tens; the product is about ${value}.` };
    },
    () => {
      const speed = 40 + k * 5;
      const hours = 2 + (k % 4);
      const distance = speed * hours;
      return { topic, prompt: `A vehicle travels ${distance} km in ${hours} hours. What is its speed in km/h?`, answer: String(speed), explanation: `Speed = distance ÷ time = ${distance} ÷ ${hours} = ${speed} km/h.` };
    },
  ];
  const prompt = numericPrompts[topicIndex]();
  const numericAnswer = Number(prompt.answer.replace(/[^\d.-]/g, ""));
  return makeQuestion(
    "numerical",
    topic,
    prompt.prompt,
    prompt.answer,
    [String(numericAnswer + 2), String(numericAnswer - 3), String(numericAnswer * 2)],
    prompt.explanation,
    n,
  );
}

const questionSeeds: Record<Exclude<SubjectId, "numerical">, [string, string, string[], string][]> = {
  verbal: [
    ["Which word is closest in meaning to “rapid”?", "quick", ["slow", "distant", "late"], "“Rapid” means happening or moving quickly."],
    ["Which word is an antonym of “scarce”?", "abundant", ["rare", "small", "limited"], "“Scarce” means limited in amount; “abundant” is its opposite."],
    ["Each of the reports ___ ready.", "is", ["are", "were", "be"], "“Each” is singular, so it takes the singular verb “is.”"],
    ["The road was flooded; ___, the trip was postponed.", "therefore", ["meanwhile", "for example", "similarly"], "“Therefore” introduces a result."],
    ["A passage lists reusable bags, bottles, and containers to reduce waste. What is its main idea?", "Reusable items can help reduce waste.", ["The passage is about one example only.", "The passage gives no main point.", "A detail not stated in the passage."], "The examples all support the main idea that reusable items reduce waste."],
    ["Which sentence should come first? A. Finally, file the papers. B. First, sort them by date. C. Then, label each folder.", "B. First, sort them by date.", ["A. Finally, file the papers.", "C. Then, label each folder.", "A conclusion with no connection."], "Sorting should happen before labeling and filing."],
    ["The bouquet of flowers ___ on the table.", "is", ["are", "were", "be"], "The subject is the singular noun “bouquet.”"],
    ["Which pronoun reference is unclear?", "Rina told May that she had the keys.", ["Rina gave May the keys.", "The clerk filed the report.", "He returned the book."], "“She” could refer to either Rina or May."],
    ["“Unlike his gregarious sister, Noel preferred quiet evenings alone.” What does gregarious mean?", "sociable", ["wet", "quiet", "fertile"], "The contrast with quiet evenings suggests gregarious means sociable."],
    ["Which phrase is most concise?", "now", ["at this point in time", "in the event that", "due to the fact that"], "“Now” expresses the same idea in fewer words."],
  ],
  analytical: [
    ["All licensed drivers in a group passed a vision test. Lito is in the group. What must be true?", "Lito passed a vision test.", ["Lito is a doctor.", "Everyone passed a road test.", "Lito owns a car."], "The first statement applies to every licensed driver in the group, including Lito."],
    ["What number comes next? 3, 6, 9, 12, __", "15", ["14", "16", "18"], "Each term increases by 3."],
    ["What letter comes next? A, C, E, G, __", "I", ["H", "J", "K"], "The letters advance two positions each time."],
    ["Book is to reading as fork is to __.", "eating", ["writing", "sleeping", "walking"], "A book is used for reading; a fork is commonly used for eating."],
    ["To bake a cake, what must happen before placing batter in the oven?", "Prepare and mix the ingredients.", ["Decorate the baked cake.", "Serve a slice.", "Wash the serving plates."], "The batter must be prepared before it can be baked."],
    ["A town adds shaded bus stops to make waiting more comfortable. Which assumption supports this plan?", "Passengers will use the shaded stops while waiting.", ["Every passenger owns a car.", "The buses will stop running.", "Shade makes trips shorter."], "The plan can improve waiting comfort only if passengers use the stops."],
    ["Some library books are new. Which conclusion is guaranteed?", "At least one library book is new.", ["All library books are new.", "No old books are in the library.", "All new books are library books."], "“Some” guarantees at least one, not all."],
    ["If a request is urgent, it receives a red label. A request has a red label. What can be concluded?", "It may be urgent, but urgency is not proven.", ["It must be urgent.", "It cannot be urgent.", "All red labels are invalid."], "Urgency implies a red label; the statement does not say only urgent requests get one."],
    ["A chart shows 12 calls Monday, 16 Tuesday, and 13 Wednesday. When were the most calls recorded?", "Tuesday", ["Monday", "Wednesday", "The totals are equal."], "Sixteen is the largest value."],
    ["A notice was sent before a deadline was missed. Does timing alone prove the notice caused the missed deadline?", "No; timing alone does not establish cause.", ["Yes, an earlier event always causes a later one.", "Yes, because notices cause delays.", "No event can have a cause."], "An event occurring earlier does not by itself establish causation."],
  ],
  general: [
    ["Which article of the 1987 Philippine Constitution contains the Bill of Rights?", "Article III", ["Article I", "Article V", "Article XII"], "The Bill of Rights is set out in Article III."],
    ["Which national branch is responsible for making laws?", "Legislative branch", ["Executive branch", "Judicial branch", "Local branch"], "Legislative power is vested in Congress, subject to the Constitution."],
    ["Who heads the executive branch of the Philippine national government?", "The President", ["The Chief Justice", "The Senate President", "The Speaker of the House"], "The President heads the executive branch."],
    ["What are the two chambers of the Philippine Congress?", "Senate and House of Representatives", ["Senate and Supreme Court", "House and Cabinet", "Courts and commissions"], "The Philippine Congress is bicameral."],
    ["What is the highest court in the Philippines?", "Supreme Court", ["Court of Appeals", "Sandiganbayan", "Regional Trial Court"], "The Supreme Court is the highest court."],
    ["What is the smallest political unit in the Philippines?", "Barangay", ["Province", "Region", "Municipality"], "The Local Government Code recognizes the barangay as the basic political unit."],
    ["In what year was Philippine independence declared in Kawit?", "1898", ["1896", "1901", "1946"], "The declaration of independence took place on June 12, 1898."],
    ["Which law sets ethical conduct standards for public officials and employees?", "Republic Act No. 6713", ["Republic Act No. 9003", "Republic Act No. 7160", "Republic Act No. 8749"], "RA 6713 is the Code of Conduct and Ethical Standards for Public Officials and Employees."],
    ["Which action directly supports waste reduction?", "Reuse a suitable container instead of discarding it.", ["Mix all waste together.", "Use more single-use packaging.", "Leave waste in a public area."], "Reusing suitable items can reduce the waste generated."],
    ["Where should you verify a current government service announcement?", "The responsible agency's official website or publication.", ["An undated forwarded message.", "An anonymous comment.", "A repost without a source."], "Official, dated agency publications are dependable sources for current announcements."],
  ],
  clerical: [
    ["In alphabetical filing, which comes first: Cruz, Ana; Cruz, Ben; Cruz, Carlo?", "Cruz, Ana", ["Cruz, Ben", "Cruz, Carlo", "All are tied"], "Compare the surname first, then the given name letter by letter."],
    ["Which file number comes first numerically: 18, 103, or 29?", "18", ["103", "29", "They are equal"], "Compare numeric values, not the number of digits."],
    ["Which word comes first in dictionary order: file, filing, fill, film?", "file", ["filing", "fill", "film"], "Compare each letter from the beginning; “file” precedes the other entries."],
    ["Choose the correctly spelled word.", "separate", ["seperate", "separrate", "seperete"], "“Separate” is the standard spelling."],
    ["Which word comes second alphabetically: apricot, apple, banana, berry?", "apricot", ["apple", "banana", "berry"], "The order is apple, apricot, banana, berry."],
    ["Which code comes first alphabetically: AB-108, AB-18, AA-108?", "AA-108", ["AB-108", "AB-18", "They are tied"], "Compare each character from the start; AA precedes AB."],
    ["Using surname-first filing, which name comes first: Dela Cruz, Ana; Diaz, Ben; De Leon, Carlo?", "De Leon, Carlo", ["Dela Cruz, Ana", "Diaz, Ben", "They are tied"], "Compare surnames alphabetically, then compare given names if needed."],
    ["Which date is earliest: 2026-03-10, 2026-01-10, 2026-02-10?", "2026-01-10", ["2026-02-10", "2026-03-10", "They are tied"], "In YYYY-MM-DD format, compare year, then month, then day."],
    ["Which pair of reference numbers is identical?", "5081 and 5081", ["5081 and 5801", "5801 and 5081", "5081 and 5082"], "Every digit matches in the same order."],
    ["When proofreading a record against its source, which detail should be checked?", "Every field, including names, dates, and reference numbers.", ["Only the document title.", "Only long-word spelling.", "Only the last character of each number."], "A careful proofread checks all identifying fields against the original."],
  ],
};

function buildQuestion(subject: SubjectId, n: number): Question {
  if (subject === "numerical") return numericalQuestion(n);
  const topic = subjects.find((item) => item.id === subject)!.topics[n % 10];
  const [basePrompt, answer, wrong, explanation] = questionSeeds[subject][n % 10];
  const variant = Math.floor(n / 10);
  const prompt = variant === 0 ? basePrompt : `${basePrompt} (Practice variation ${variant + 1})`;
  return makeQuestion(subject, topic, prompt, answer, wrong, explanation, n);
}

export const questionBank: Record<SubjectId, Question[]> = Object.fromEntries(
  subjects.map((subject) => [subject.id, Array.from({ length: 50 }, (_, index) => buildQuestion(subject.id, index))]),
) as Record<SubjectId, Question[]>;

export const allQuestions = subjects.flatMap((subject) => questionBank[subject.id]);

export const flashcards: Record<SubjectId, Flashcard[]> = Object.fromEntries(
  subjects.map((subject) => [
    subject.id,
    lessons[subject.id].flatMap((lesson, index) => [
      { id: `${subject.id}-${index}-concept`, subject: subject.id, term: lesson.title, definition: lesson.explanation },
      { id: `${subject.id}-${index}-example`, subject: subject.id, term: `Example: ${lesson.title}`, definition: lesson.example },
      { id: `${subject.id}-${index}-tip`, subject: subject.id, term: `Common mistake: ${lesson.title}`, definition: `${lesson.mistake} Tip: ${lesson.tip}` },
    ]),
  ]),
) as Record<SubjectId, Flashcard[]>;
