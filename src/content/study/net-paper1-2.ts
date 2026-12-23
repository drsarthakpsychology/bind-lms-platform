/* Module · General paper, Part III (Advanced level). Original text written for VIBHA School of Psychology. Dated facts checked December 2026; recheck every exam cycle. */
export const part2 = String.raw`
# Part III · Advanced: ICT, environment and higher education

## 3.1 Information and communication technology (ICT) [core][advanced]
The last three units are facts. Some never change, like the bits in a byte. Others change every year, like the names of digital schemes. Learn the first kind once, and look up the second kind again before each exam.

### What is inside a computer
**Hardware** is what you can touch. Some of it brings things in, such as a keyboard, a scanner or a microphone: **input**. Some of it gives things out, such as a screen or a **printer**: **output**. Between them sits the [[CPU = the central processing unit, the part of a computer that carries out instructions]].

**Software** is the set of instructions. **System** software, such as Windows, Linux or Android, runs the machine. **Application** software, such as a browser, does a job for you. In **open-source** software everyone may read the code. **Freeware** only costs nothing.

### Two kinds of memory
Think of a desk and a cupboard. **RAM** is the desk, where work lies open. Cut the power and the desk is empty. Such memory is called [[volatile = losing its contents when the power goes off]].

**ROM** holds the instructions for starting, and keeps them without power. **Cache** is a tiny and very fast store close to the CPU. The cupboard is the hard disk, the SSD or the cloud.

:::widget flow
{"title": "Computer memory", "layout": "tree", "nodes": [{"id": "m", "label": "Memory and storage", "detail": ""}, {"id": "pm", "label": "Primary", "detail": "Directly used by the CPU", "parent": "m"}, {"id": "sm", "label": "Secondary", "detail": "Long-term storage", "parent": "m"}, {"id": "ram", "label": "RAM", "detail": "Volatile working memory", "parent": "pm"}, {"id": "rom", "label": "ROM", "detail": "Non-volatile start-up instructions", "parent": "pm"}, {"id": "cache", "label": "Cache", "detail": "Very fast, near the CPU", "parent": "pm"}, {"id": "hd", "label": "Hard disk, SSD, pen drive, cloud", "detail": "Keeps data without power", "parent": "sm"}]}
:::

### Counting in bits
A **bit** is a 0 or a 1. **8 bits are a byte**, and 4 bits are a nibble. Then it goes up in steps of 1,024: KB, MB, GB, TB, PB.

We count in tens, and a computer counts in twos. In binary the places are worth 1, 2, 4, 8, 16, from right to left. So 1101 is 8 + 4 + 0 + 1 = **13**. **Octal** counts in eights, and **hexadecimal** in sixteens, with the letters A to F for 10 to 15.

Computers grew in generations: vacuum tubes, transistors, integrated circuits, microprocessors, and then machines built around AI.

### The internet is not the web
The **internet** is the net of all the connected machines. The **World Wide Web** is one service on it, the pages with links. **Tim Berners-Lee** proposed it at CERN in 1989. E-mail is another service.

A **browser**, such as Chrome, shows pages. A **search engine**, such as Google, finds them.

Networks are named by size: **PAN** around one person, **LAN** in a building, **MAN** in a city, **WAN** across the world.

### Protocols: the rules of the road
A [[protocol = an agreed set of rules by which machines talk to each other]] is needed for each job.

| Protocol | Job |
|---|---|
| **TCP/IP** | Carries everything in small packets |
| **HTTP, HTTPS** | Web pages; the S means encrypted |
| **FTP** | Moves files |
| **SMTP** | **Sends** e-mail |
| **POP3, IMAP** | **Fetch** e-mail; IMAP keeps all devices the same |
| **DNS** | Turns a name into a number address |

That number is the IP address. **IPv4** has 32 bits and **IPv6** has 128, because the world ran out of the short ones. Web names tell you something too: **.ac.in** is an Indian college, and **.gov.in** the government.

### How an e-mail travels
:::widget flow
{"title": "How an e-mail travels", "layout": "chain", "nodes": [{"id": "n0", "label": "Compose", "detail": "Attachment encoded"}, {"id": "n1", "label": "SMTP out", "detail": "To the sender's mail server"}, {"id": "n2", "label": "DNS lookup", "detail": "Find the receiver's mail server"}, {"id": "n3", "label": "SMTP across", "detail": "Server to server over TCP/IP"}, {"id": "n4", "label": "Mailbox", "detail": "Stored on the receiving server"}, {"id": "n5", "label": "IMAP or POP3", "detail": "Fetched by the reader's device"}]}
:::

People in **To** and **CC** are seen by everybody. People in **BCC** are hidden from the others. When you write to forty clients of a clinic, only BCC keeps their names private.

### Renting computers: the cloud
You can rent bare machines (**IaaS**, infrastructure), a place to build programs (**PaaS**, platform), or a finished program (**SaaS**, software). Webmail is SaaS.

### Five ways to do harm
| Threat | How it works |
|---|---|
| **Virus** | Hides in a file and spreads when it is opened |
| **Worm** | Spreads through a network by itself |
| **Trojan horse** | Looks useful and hides harm |
| **Ransomware** | Locks your files and asks for money |
| **Phishing** | A false message that makes **you** give the password |

:::widget sort
{"prompt": "Name the threat.", "buckets": ["Virus", "Worm", "Trojan horse", "Ransomware", "Phishing"], "items": [{"text": "Attaches itself to a file and spreads when the file is opened", "bucket": 0}, {"text": "Copies itself across a network without anyone opening anything", "bucket": 1}, {"text": "A free 'exam result checker' app that secretly steals your contacts", "bucket": 2}, {"text": "Locks a hospital's files and demands payment in cryptocurrency", "bucket": 3}, {"text": "An email that looks like it is from your bank, asking you to 'verify' your password", "bucket": 4, "why": "Phishing tricks a person rather than infecting a machine; two-factor authentication limits the damage."}]}
:::

### Keeping safe
- Use a different strong password for each account, and **two-factor authentication**, which asks for a second proof.
- Install updates. Keep a copy of your files somewhere else.
- **Never tell anyone an OTP.** No bank asks for it.
- A **firewall** guards the border of a network. **Encryption** makes data unreadable to others.

In India, serious attacks are reported to **CERT-In**. The main law is the **Information Technology Act, 2000**.

### Digital schemes for learning and research
As of December 2026. Sort them by what they are for, and they are easy to keep.

| For | Schemes |
|---|---|
| Courses | **SWAYAM**; **NPTEL** by the IITs; SWAYAM Prabha on television |
| Reading | **e-PG Pathshala**; **National Digital Library**, built at IIT Kharagpur |
| Journals | **One Nation One Subscription**, since 1 January 2025 |
| Theses and plans | **Shodhganga** and **Shodhgangotri**, both by INFLIBNET |
| Experts | **Vidwan** |
| Copied text | **Shodh Shuddhi** |

One Nation One Subscription opens thousands of international journals to government institutions.

### Digital schemes for records and schools
| For | Schemes |
|---|---|
| Credits | **Academic Bank of Credits**: a store of what you have earned |
| Identity | **APAAR**, one number for each student |
| Certificates | **DigiLocker** and the National Academic Depository |
| Running a university | **Samarth** |
| Schools | **DIKSHA**; **PM eVidya** is the umbrella |
| Experiments | **Virtual Labs** |

:::widget sort
{"prompt": "Which is each?", "buckets": ["Hardware or memory", "Protocol or network", "Security threat", "Indian digital initiative"], "items": [{"text": "Volatile memory that loses data when power is off", "bucket": 0, "why": "RAM."}, {"text": "The protocol used to send e-mail", "bucket": 1, "why": "SMTP."}, {"text": "A program that spreads across networks by itself", "bucket": 2, "why": "A worm."}, {"text": "Repository of Indian PhD theses", "bucket": 3, "why": "Shodhganga."}, {"text": "Translates domain names into IP addresses", "bucket": 1, "why": "DNS."}, {"text": "Locks files and demands payment", "bucket": 2, "why": "Ransomware."}, {"text": "A digital store of credits for multiple entry and exit", "bucket": 3, "why": "Academic Bank of Credits."}, {"text": "Read-only memory holding start-up instructions", "bucket": 0}]}
:::

:::recall
1. RAM versus ROM. || RAM: temporary, volatile working memory. ROM: permanent, non-volatile, holds start-up instructions.
2. How many bits in a byte, and bytes in a kilobyte? || 8 bits; 1,024 bytes.
3. Which protocol sends e-mail, and which two receive it? || SMTP sends; POP3 and IMAP receive.
4. What is the difference between CC and BCC? || CC recipients are visible to all; BCC recipients are hidden.
5. How many bits are in IPv4 and IPv6 addresses? || 32 and 128.
6. What does ONOS provide, and from when? || National access to international journals for government higher-education and research institutions, from 1 January 2025.
:::

:::mcq
Q: The binary number 1101 equals the decimal number:
- *13
- 11
- 12
- 15
> The places are 8, 4, 2 and 1, and 8 + 4 + 0 + 1 = 13. The number 11 is 1011. The number 12 is 1100. The number 15 is 1111.

Q: Which is NOT an input device?
- *Printer
- Scanner
- Keyboard
- Microphone
> A printer gives something out, so it is output. A scanner, a keyboard and a microphone all bring something in.

Q: A program that disguises itself as useful software but carries hidden harm is a:
- Worm
- Firewall program
- Cookie
- *Trojan horse
> It looks useful and hides harm, like the horse of Troy. A worm spreads by itself without a disguise. A firewall protects. A cookie is a small note a website leaves in your browser.

Q: Shodhganga is maintained by:
- *INFLIBNET
- NAAC
- AICTE's library
- NCERT
> INFLIBNET in Gandhinagar runs it. NAAC accredits institutions. AICTE looks after technical education. NCERT works for schools.

Q: Farhan's grandmother gets a message: "Your pension stops today. Open this link and enter your bank password." No program is installed on her phone. What is this?
- A worm, because it has spread to her through the network
- Ransomware, because it threatens her with losing money
- *Phishing, because it tricks her into giving a secret
- A virus, because opening the link would infect a file
> The message works on the person and asks for a password, which is phishing. A worm copies itself between machines. Ransomware locks files and then demands payment. A virus hides in a file, and here nothing has been infected.
:::

## 3.2 People, development and environment [core][advanced]
This unit asks one large question: how can people live well now without spoiling the world for those who come later? The answer has a name, and nearly everything in the unit hangs on it.

### Development that lasts
In 1987 a United Nations commission led by Gro Harlem Brundtland wrote a report. It defined [[sustainable development = meeting the needs of today without making it impossible for future generations to meet theirs]]. Every exam asks for this **Brundtland Report**.

Goals followed. First came the 8 **Millennium Development Goals**, from 2000 to 2015. In September 2015 the **Sustainable Development Goals** replaced them: **17 goals and 169 targets**, to be reached by **2030**.

Know three of them. Goal **3** is health and well-being, and mental health is in it. Goal **4** is good education. Goal **13** is climate action. In India, NITI Aayog scores each state in its **SDG India Index**.

### The air we breathe
The finest dust is the worst. **PM2.5** is so small that it passes from the lungs into the blood.

India's **Air Quality Index** puts eight pollutants into one number.

| Number | Band |
|---|---|
| 0 to 50 | Good |
| 51 to 100 | Satisfactory |
| 101 to 200 | Moderately polluted |
| 201 to 300 | Poor |
| 301 to 400 | Very poor |
| 401 to 500 | Severe |

The **National Clean Air Programme** began in 2019. Bad air harms the heart and lungs. It is also linked with depression and with weaker memory in old age.

### Water, soil, noise and waste
- **Water**: sewage, factories, fertiliser. Too much fertiliser makes a lake choke on its own plants, which is **eutrophication**. **BOD** measures how much oxygen the rot uses up.
- **Soil**: pesticides, heavy metals, plastic.
- **Noise**: measured in decibels.
- **Waste**: old electronics fall under the **E-Waste Rules of 2022**. Certain **single-use plastics** have been banned since **1 July 2022**.

### Energy
Coal, oil and gas will run out, so they are **non-renewable**. Sun, wind, water, biomass and heat from the earth are **renewable**. Nuclear power gives little carbon, but its fuel is limited.

The **National Solar Mission** dates from 2010. India and France started the **International Solar Alliance** in 2015, and its seat is in Gurugram. The **Green Hydrogen Mission** came in 2023.

In 2025 India reached a mark five years early: **half of its installed power capacity** no longer needs fossil fuel. Capacity is what could be produced. Coal still gives most of the electricity that is really used.

### Why the earth warms
Sunlight warms the ground, and the ground sends back heat. Some gases hold that heat, like a blanket. Without them we would freeze. With more of them we overheat. These [[greenhouse gases = gases in the air that hold back heat from leaving the earth]] are above all carbon dioxide, methane and nitrous oxide.

India answered in 2008 with the **National Action Plan on Climate Change** and its **eight missions**:

- solar, energy efficiency, sustainable habitat, water,
- the Himalayan ecosystem, Green India, sustainable agriculture, strategic knowledge.

### What India has promised
Each country writes its own promise, called a [[NDC = nationally determined contribution, a country's own climate promise under the Paris Agreement]]. India has two that you should keep apart.

| | For 2030, set in 2022 | For 2035, set in March 2026 |
|---|---|---|
| Emissions for each rupee of GDP, against 2005 | 45 percent less | 47 percent less |
| Power capacity without fossil fuel | 50 percent | 60 percent |
| Extra carbon held by forests and trees | 2.5 to 3 billion tonnes | 3.5 to 4 billion tonnes |

Behind both stands **net zero by 2070**, announced in Glasgow in 2021. **Net zero** means giving out no more than is taken up again.

### When disaster strikes
The **Disaster Management Act, 2005** set up the **NDMA**, chaired by the Prime Minister, and the rescue force **NDRF**. Worldwide the **Sendai Framework** guides the years **2015 to 2030**. Before it came Hyogo.

After a flood people need water, shelter and their family first. Then comes [[psychological first aid -> trauma/3.1]], which is part of the plan too.

### Seven laws in India
In 1984 gas leaked from a factory in **Bhopal** and killed thousands. Two years later came the **Environment (Protection) Act, 1986**, a wide umbrella over the older laws.

:::widget timeline
{"prompt": "Put India's main environmental laws in the order they were passed.", "events": [{"label": "Wildlife (Protection) Act", "when": "1972"}, {"label": "Water (Prevention and Control of Pollution) Act", "when": "1974"}, {"label": "Forest (Conservation) Act", "when": "1980"}, {"label": "Air (Prevention and Control of Pollution) Act", "when": "1981"}, {"label": "Environment (Protection) Act, after the Bhopal gas disaster", "when": "1986"}, {"label": "Biological Diversity Act", "when": "2002"}, {"label": "National Green Tribunal Act", "when": "2010"}], "why": "Water came before air, and the umbrella Environment (Protection) Act followed Bhopal. A hook: Wildlife, Water, Forest, Air, Environment, Biodiversity, Tribunal."}
:::

The Constitution speaks as well. **Article 48A** tells the state to protect the environment, and **Article 51A(g)** tells every citizen. Courts have read a clean environment into **Article 21**, the right to life.

### The story of the world's agreements
Follow six stops, and the long list becomes a story.

:::widget flow
{"title": "Global environment milestones", "layout": "chain", "nodes": [{"id": "n0", "label": "1972 Stockholm", "detail": "First UN environment conference; UNEP"}, {"id": "n1", "label": "1987 Montreal", "detail": "Ozone layer"}, {"id": "n2", "label": "1992 Rio", "detail": "UNFCCC, biodiversity convention, Agenda 21"}, {"id": "n3", "label": "1997 Kyoto", "detail": "Binding cuts for developed countries"}, {"id": "n4", "label": "2015 Paris", "detail": "Every country's NDC; well below 2°C"}, {"id": "n5", "label": "2022 Kunming-Montreal", "detail": "Biodiversity: 30% protected by 2030"}]}
:::

### Climate, ozone, nature or poison?
Ozone is a thin layer high above us that blocks harmful rays. It is another problem than warming, and has other treaties.

| About | Agreements |
|---|---|
| **Ozone** | Vienna 1985, **Montreal 1987**; the Kigali Amendment of 2016 adds HFC gases |
| **Climate** | UNFCCC 1992, **Kyoto 1997**, **Paris 2015** |
| **Nature** | Ramsar 1971 (wetlands), CITES 1973 (trade in rare species), Biological Diversity 1992 |
| **Poisons and waste** | Basel 1989, Rotterdam 1998, Stockholm 2001, Minamata 2013 (mercury) |

:::trap Two Stockholms
The Stockholm **Conference** of 1972 was the first world meeting on the environment and gave us UNEP. The Stockholm **Convention** of 2001 is about poisons that stay in nature for decades.
:::

### Sort them by purpose
:::widget sort
{"prompt": "Match each agreement to its main purpose.", "buckets": ["Ozone", "Climate", "Biodiversity or wetlands", "Chemicals or waste"], "items": [{"text": "Montreal Protocol (1987)", "bucket": 0}, {"text": "Kyoto Protocol (1997)", "bucket": 1, "why": "Binding cuts in greenhouse gas emissions for developed countries."}, {"text": "Ramsar Convention (1971)", "bucket": 2}, {"text": "Basel Convention (1989)", "bucket": 3}, {"text": "Paris Agreement (2015)", "bucket": 1}, {"text": "Minamata Convention (2013)", "bucket": 3, "why": "Mercury."}, {"text": "Vienna Convention (1985)", "bucket": 0}, {"text": "Convention on Biological Diversity (1992)", "bucket": 2}]}
:::

### From Kyoto to Paris
**Kyoto** was adopted in 1997 and came into force only in **2005**. It bound the rich countries alone, with fixed numbers. **Paris** asks **every** country for its own promise, and keeps warming "well below 2°C", if possible 1.5. Every five years a **global stocktake** checks the sum. The first ended in Dubai in 2023.

:::widget timeline
{"prompt": "Put these international environmental agreements in order.", "events": [{"label": "Ramsar Convention on wetlands", "when": "1971"}, {"label": "Stockholm Conference creates UNEP", "when": "1972"}, {"label": "Montreal Protocol on the ozone layer", "when": "1987"}, {"label": "Rio Earth Summit: UNFCCC and the biodiversity convention", "when": "1992"}, {"label": "Kyoto Protocol: binding cuts for developed countries", "when": "1997"}, {"label": "Minamata Convention on mercury", "when": "2013"}, {"label": "Paris Agreement: nationally determined contributions", "when": "2015"}, {"label": "Kunming-Montreal biodiversity framework", "when": "2022"}], "why": "Ramsar is the oldest of these. Stockholm began global environmental diplomacy; Rio produced the climate convention that Kyoto and Paris build on."}
:::

### The latest climate meetings
Each yearly meeting is called a **COP**.

- **COP29**, Baku, 2024: at least 300 billion dollars a year for poorer countries by 2035.
- **COP30**, Belém in Brazil, November 2025.
- **COP31**, **Antalya** in Türkiye, November 2026, with Australia leading the talks. It ended on 22 November **without an overall agreement**, because countries could not agree on what to say about fossil fuels.
- **COP32** is planned for Addis Ababa in Ethiopia, November 2027.

:::recall
1. How many SDGs and targets are there, and for which year? || 17 goals and 169 targets, for 2030.
2. Which act did India pass after the Bhopal gas disaster? || The Environment (Protection) Act, 1986.
3. Name the eight missions of the NAPCC. || Solar; energy efficiency; sustainable habitat; water; Himalayan ecosystem; Green India; sustainable agriculture; strategic knowledge for climate change.
4. What did the Kigali Amendment add to the Montreal Protocol? || The phase-down of HFCs.
5. What are India's three main updated NDC targets for 2030? || 45% lower emissions intensity of GDP than in 2005; 50% non-fossil installed power capacity; an extra 2.5 to 3 billion tonnes CO2e carbon sink.
6. What period does the Sendai Framework cover? || 2015 to 2030.
:::

:::mcq
Q: The Brundtland Report (1987) is best known for:
- Launching the Sustainable Development Goals
- Creating the UN Environment Programme
- *Defining sustainable development
- Setting binding emission targets
> It gave the definition of sustainable development. The Sustainable Development Goals came in 2015. UNEP grew out of the Stockholm meeting of 1972. Binding targets came with Kyoto.

Q: India's National Air Quality Index treats an AQI of 250 as:
- Satisfactory
- *Poor
- Moderately polluted
- Severe
> 250 lies between 201 and 300, which is poor. Satisfactory ends at 100. Moderately polluted ends at 200. Severe begins at 401.

Q: The Kyoto Protocol came into force in:
- 1997
- *2005
- 2001
- 2015
> It was adopted in 1997 and in force from 2005. In 2001 its rules were agreed. The year 2015 belongs to Paris.

Q: Which constitutional article directs the state to protect and improve the environment?
- Article 21A
- Article 45
- Article 51A(h)
- *Article 48A
> Article 48A was added in 1976 and speaks to the state. Article 21A is about free education. Article 45 is about small children. Article 51A(h) asks citizens for a scientific temper; the environment is in 51A(g).
:::

## 3.3 Higher education in India: from Takshashila to independence [core][advanced]
Why do Indian colleges still belong to a university in another town? Why is English so strong? The answers lie in history. Read this section as a story in three acts: old centres, colonial rule, a free country.

### Act one: the old centres
**Takshashila**, near today's Rawalpindi in Pakistan, is the oldest. It had no campus. Students came to live with a teacher. Tradition connects it with Panini the grammarian, Chanakya and the physician Charaka.

**Nalanda** in Bihar was different: a great monastery where thousands lived and studied. It was founded in the 5th century under the Gupta ruler **Kumaragupta I**. In the 7th century the Chinese monk **Xuanzang**, also written Hiuen Tsang, studied there and described it. It was destroyed around 1200. A new Nalanda University was set up by a law of 2010.

### The Pala kings and the west
| Centre | Where | Founder or ruler |
|---|---|---|
| **Vikramashila** | Bihar | **Dharmapala**, a Pala king; Atisha taught there |
| **Odantapuri** | Bihar | Gopala, the first Pala king |
| **Somapura** | Now in Bangladesh | Dharmapala |
| **Jagaddala** | Bengal | Ramapala |
| **Valabhi** | Gujarat | The Maitraka rulers |
| **Kanchi** | Tamil Nadu | Many faiths and rulers |

Later there were **maktabs** for children and **madrasas** for higher study, next to pathshalas and tols.

:::widget timeline
{"prompt": "Put these centres of learning in the order they were founded or flourished.", "events": [{"label": "Takshashila, linked by tradition with Panini and Chanakya", "when": "Earliest"}, {"label": "Nalanda, founded under Kumaragupta I", "when": "5th c. CE"}, {"label": "Valabhi, under the Maitrakas", "when": "6th c. CE"}, {"label": "Vikramashila, founded by Dharmapala", "when": "Late 8th c."}, {"label": "Jagaddala, founded by Ramapala", "when": "11th to 12th c."}], "why": "Takshashila had no single campus and is the oldest. Nalanda was Gupta; Vikramashila and Jagaddala were Pala foundations."}
:::

### Act two: English education
In **1813** the East India Company had to set aside money for education for the first time. For what kind? In **1835** **Macaulay** decided the quarrel in favour of English and Western learning. Only a small upper class was to be taught, and knowledge should trickle down. This idea is called **downward filtration**.

In **1854** **Wood's Despatch** planned a whole system: departments of education, grants to schools, and universities like the one in London. It is called the "**Magna Carta of English education in India**".

### The first universities, and what they lacked
In **1857** came the universities of **Calcutta, Bombay and Madras**. They did not teach. They examined the students of colleges, which were **affiliated** to them. That is why so many colleges belong to a distant university until today.

| Year | Commission | What it did |
|---|---|---|
| 1882 | **Hunter** | Looked at school education |
| 1902 | **Raleigh** | Led to the **Indian Universities Act, 1904**, under Curzon |
| 1917 | **Sadler** | Twelve years of school before university |
| 1929 | **Hartog** | Quality before quantity |
| 1944 | **Sargent** | A plan for 40 years after the war |

:::widget timeline
{"prompt": "Put these colonial landmarks in Indian education in order.", "events": [{"label": "Charter Act: first funds for education", "when": "1813"}, {"label": "Macaulay's Minute favours English education", "when": "1835"}, {"label": "Wood's Despatch, the 'Magna Carta' of English education", "when": "1854"}, {"label": "Universities of Calcutta, Bombay and Madras", "when": "1857"}, {"label": "Hunter Commission on primary and secondary education", "when": "1882"}, {"label": "Indian Universities Act under Curzon", "when": "1904"}, {"label": "Sadler Commission on Calcutta University", "when": "1917"}, {"label": "Sargent Plan for post-war education", "when": "1944"}], "why": "Wood's Despatch proposed the universities, which opened three years later. Hook: Charter, Macaulay, Wood, Universities, Hunter, Curzon, Sadler, Sargent."}
:::

### Act three: a free country asks what for
The **Radhakrishnan Commission** of 1948 and 1949 was the first after independence. It asked for a body to look after universities. So the **UGC** was opened on 28 December **1953** and became a body by law in **1956**.

The **Kothari Commission** (1964 to 1966) began its report with a famous line: "The destiny of India is now being shaped in her classrooms." It gave us the pattern **10 + 2 + 3** and asked for 6 percent of national income for education. The first **National Policy on Education** followed in 1968.

### From 1976 to 2020
- **1976**: the 42nd Amendment moves education from the states' list to the **Concurrent List**, shared by the Centre and the states.
- **1985**: IGNOU, the national open university.
- **1986**: the second national policy, renewed in 1992. NAAC and autonomous colleges come from it.
- **2002**: the 86th Amendment makes education a right for children of 6 to 14, in **Article 21A**. The Act for it came in 2009.
- **2009**: the **Yash Pal** Committee asks for one regulator.
- **2013**: **RUSA** gives central money to state universities.
- **2020**: the present policy.

:::widget timeline
{"prompt": "Put these milestones in Indian higher education since independence in order.", "events": [{"label": "Radhakrishnan's University Education Commission", "when": "1948"}, {"label": "UGC becomes a statutory body", "when": "1956"}, {"label": "Kothari Commission: 10 + 2 + 3", "when": "1964"}, {"label": "First National Policy on Education", "when": "1968"}, {"label": "42nd Amendment puts education on the Concurrent List", "when": "1976"}, {"label": "National Policy on Education with open universities and NAAC", "when": "1986"}, {"label": "86th Amendment: Article 21A, right to education", "when": "2002"}, {"label": "National Education Policy 2020", "when": "2020"}], "why": "Commissions came first and policies followed them: Kothari led to the 1968 policy. The 1976 amendment made education a shared Centre and State subject."}
:::

### What the Constitution says
| Article | About |
|---|---|
| **21A** | Free, compulsory education from 6 to 14 |
| **29, 30** | Minorities: their culture, their own institutions |
| **45** | Care and education up to 6 |
| **46** | Scheduled Castes, Scheduled Tribes, weaker sections |
| **350A** | Mother tongue in the primary years |
| **51A(k)** | The parents' duty |

Two entries in the lists matter. **Entry 66** of the Union List gives the Centre the standards of higher education, and the UGC rests on it. **Entry 25** of the Concurrent List holds education in general.

### Put each in its time
:::widget sort
{"prompt": "Place each landmark in its period.", "buckets": ["Ancient", "Colonial (before 1947)", "After independence"], "items": [{"text": "Nalanda founded under Kumaragupta I", "bucket": 0}, {"text": "Wood's Despatch", "bucket": 1}, {"text": "Radhakrishnan Commission recommends a UGC", "bucket": 2}, {"text": "Indian Universities Act under Curzon", "bucket": 1}, {"text": "Kothari Commission proposes 10 + 2 + 3", "bucket": 2}, {"text": "Vikramashila founded by Dharmapala", "bucket": 0}, {"text": "Sadler Commission on Calcutta University", "bucket": 1}, {"text": "Education moved to the Concurrent List", "bucket": 2}]}
:::

How psychology itself came into these universities is told in [[how modern psychology came to India -> foundations/3.1]].

:::recall
1. Which document is called the Magna Carta of English education in India, and when? || Wood's Despatch, 1854.
2. Name the first three modern universities and the year. || Calcutta, Bombay and Madras, 1857.
3. Who chaired the University Education Commission of 1948-49, and what did it recommend? || S. Radhakrishnan; a University Grants Commission.
4. When was the UGC inaugurated, and when did it become statutory? || 28 December 1953; UGC Act, 1956.
5. Which amendment moved education to the Concurrent List? || The 42nd Amendment, 1976.
6. Who founded Nalanda and Vikramashila? || Kumaragupta I (Gupta) and Dharmapala (Pala).
:::

:::mcq
Q: The Indian Universities Act of 1904 followed the recommendations of the:
- Hunter Commission
- Sadler Commission
- Sargent Plan of 1944
- *Raleigh Commission
> The Raleigh Commission of 1902 led to the Act of 1904. Hunter wrote in 1882, about schools. Sadler came later, in 1917. Sargent came in 1944.

Q: "The destiny of India is now being shaped in her classrooms" is from the report of the:
- Radhakrishnan Commission
- Mudaliar Commission
- *Kothari Commission
- Yash Pal Committee
> The line opens the Kothari report. Radhakrishnan's report led to the UGC. Mudaliar's was about secondary schools. Yash Pal's was about renewing higher education.

Q: The Chinese pilgrim who studied at Nalanda in the 7th century was:
- Fa-Hien
- Al-Biruni
- Megasthenes (Greek envoy)
- *Xuanzang (Hiuen Tsang)
> Xuanzang studied there in the 7th century. Fa-Hien came earlier, in the 5th. Al-Biruni came in the 11th, with Mahmud of Ghazni. Megasthenes was a Greek at the Maurya court.
:::

## 3.4 Higher education today: NEP 2020, regulators and governance [core][advanced]
The history ended with a new policy in 2020. It wants to undo two things you have just read about: colleges that only prepare for a distant exam, and too many bodies that control. Keep these two aims in mind and the details make sense.

### The policy in brief
The **National Education Policy** was approved on **29 July 2020**. The committee was led by **Dr K. Kasturirangan**. The ministry became the **Ministry of Education** again.

**In schools** the pattern **5 + 3 + 3 + 4** takes the place of 10 + 2: foundational, preparatory, middle, secondary. Children should learn in their mother tongue at least up to Grade 5.

### Numbers to remember
- The [[gross enrolment ratio = students in higher education for every 100 people of the age 18 to 23]] is to reach **50 percent by 2035**. In 2023-24 it stood at **30**, according to the survey published in July 2026.
- Public spending on education is to reach **6 percent of GDP**, the old wish of Kothari.
- Affiliation is to end within **15 years**.

### A degree with several exits
A degree now has four years, and you may leave and return.

| You leave after | You get |
|---|---|
| 1 year | Certificate |
| 2 years | Diploma |
| 3 years | Bachelor's degree |
| 4 years | Bachelor's with honours or research |

Your credits wait for you in the **Academic Bank of Credits**.

The policy also **ended the MPhil**. For clinical psychology the RCI has a two-year **Master in Clinical Psychology** instead. In July 2026 a High Court asked for the MPhil to be opened again for students already on the old path. See [[how the training route changed -> ethics-law/2.6]].

### One regulator with four arms
The policy wants one body, the **Higher Education Commission of India**. Each arm has a single job, so that nobody gives money and judges as well.

:::widget flow
{"title": "NEP 2020's proposed regulator", "layout": "tree", "nodes": [{"id": "h", "label": "Higher Education Commission of India", "detail": "One umbrella body"}, {"id": "n1", "label": "NHERC", "detail": "Regulation", "parent": "h"}, {"id": "n2", "label": "NAC", "detail": "Accreditation", "parent": "h"}, {"id": "n3", "label": "HEGC", "detail": "Grants", "parent": "h"}, {"id": "n4", "label": "GEC", "detail": "Standards and learning outcomes", "parent": "h"}], "caption": "Medical and legal education stay outside. NAC is not the existing NAAC."}
:::

Medicine and law stay outside. The policy also asked for a research fund. It exists now as the **Anusandhan National Research Foundation**, under a law of 2023.

### Has it happened? As of December 2026, no
A bill to do it came to the Lok Sabha on **15 December 2025**: the **Viksit Bharat Shiksha Adhishthan Bill**, or VBSA Bill for short. It would replace the UGC, AICTE and NCTE by one body with three councils, for regulation, accreditation and standards. A **Joint Parliamentary Committee** is studying it, and its report had not been adopted in December 2026.

**So the UGC, AICTE and NCTE are still working.** Check again before your exam.

:::widget decide
{"scene": "A general paper question asks: 'Under NEP 2020, which is NOT one of the four verticals of the proposed Higher Education Commission of India?' The options are NHERC, NAC, HEGC and NAAC.", "ask": "Which do you choose?", "choices": [{"label": "NAC", "verdict": "harm", "outcome": "Wrong: the National Accreditation Council is one of the four verticals.", "why": "NAC is the proposed accreditation vertical."}, {"label": "NAAC", "verdict": "best", "outcome": "Correct. NAAC is the existing accreditation council; the NEP's proposed vertical is the NAC. The fourth vertical, missing from the options, is the General Education Council (GEC).", "why": "Exam setters use near-identical names: NAC (proposed) versus NAAC (existing)."}, {"label": "HEGC", "verdict": "harm", "outcome": "Wrong: the Higher Education Grants Council is the funding vertical.", "why": "NHERC, NAC, HEGC and GEC are the four verticals."}]}
:::

### Who looks after what
| Body | Its field |
|---|---|
| **UGC**, by law since 1956 | Universities: standards and grants |
| **AICTE** | Technical and management education |
| **NCTE** | Training of teachers |
| **NMC**, since 2020 | Medicine, in place of the old council |
| **Bar Council** | Law |
| **RCI**, Act of 1992 | Rehabilitation, **with clinical psychologists** |

### Who checks and who counts
- **NAAC**, Bengaluru, 1994: **accredits** institutions, which means saying that they reach a standard. It has announced a change from grades to yes or no, with levels above that. The new system was not fully running in late 2026.
- **NBA**: accredits single programmes, mostly technical.
- **NIRF**, launched in **2015**: **ranks** institutions against each other. It looks at teaching, research, results of graduates, inclusion and reputation.
- **NTA**, 2017: holds the national tests.
- **INFLIBNET**, Gandhinagar: joins the libraries.
- **ICSSR**, 1969: supports social science research.

:::widget sort
{"prompt": "Which body does each job?", "buckets": ["UGC", "NAAC", "RCI", "NTA"], "items": [{"text": "Accredits colleges and universities", "bucket": 1}, {"text": "Registers clinical psychologists", "bucket": 2}, {"text": "Conducts the national entrance and eligibility tests", "bucket": 3}, {"text": "Gives grants and sets standards for universities", "bucket": 0}, {"text": "Maintains the Central Rehabilitation Register", "bucket": 2}, {"text": "Moving to binary accreditation with maturity levels", "bucket": 1}]}
:::

### Kinds of universities
**Central** universities are made by Parliament, and **state** universities by a state law. A **deemed** university gets its status from the Centre on the advice of the UGC. **Institutions of National Importance**, such as the IITs and AIIMS, each stand under a law of Parliament.

### Who runs a university
The head in name is the **Visitor** in a central university, who is the **President of India**. In a state university it is the **Chancellor**, usually the **Governor**, though some states have changed this. The person who really leads is the **Vice-Chancellor**.

| Body | Decides on |
|---|---|
| Court or Senate | The broad line |
| Executive Council or Syndicate | Money, posts, property |
| Academic Council | Courses, exams, standards |
| Board of Studies | The syllabus of one subject |
| IQAC | Quality, from inside |

:::recall
1. When was NEP 2020 approved, and who chaired its drafting committee? || 29 July 2020; Dr K. Kasturirangan.
2. What GER target does NEP 2020 set for higher education? || 50% by 2035.
3. Name the four verticals of HECI. || NHERC (regulation), NAC (accreditation), HEGC (grants), GEC (standards).
4. What are the exit points in the four-year undergraduate programme? || Certificate after 1 year, diploma after 2, degree after 3, honours or research degree after 4.
5. Which body registers clinical psychologists in India? || The Rehabilitation Council of India.
6. What is the status of the VBSA Bill as of December 2026? || Introduced 15 December 2025 and referred to a Joint Parliamentary Committee; not passed; UGC, AICTE and NCTE continue.
:::

:::mcq
Q: Under NEP 2020, the school structure is:
- *5 + 3 + 3 + 4
- 10 + 2
- 8 + 4
- 6 + 3 + 3 + 2
> The four stages are 5, 3, 3 and 4 years. The pattern 10 + 2 is the old one. The patterns 8 + 4 and 6 + 3 + 3 + 2 are not in the policy.

Q: NIRF was launched by the Ministry of Education in:
- 2010
- *2015
- 2018
- 2020
> It was launched in 2015, and the first ranks came in 2016. The years 2010 and 2018 have no link with it. In 2020 the new policy came.

Q: The President of India is the Visitor of:
- All state universities
- *Central universities
- Private universities only
- Deemed universities only
> The President is Visitor of the central universities. State universities usually have the Governor as Chancellor. Private and deemed universities have their own chancellors.
:::

## 3.5 General paper question styles: practice across units [core][advanced]
You have the facts of all ten units. The paper asks for them in only a few forms. Whoever knows the form saves time and falls into fewer traps.

### Assertion and reason
You get a claim (A) and a reason (R). There are **three** questions in one: is A true, is R true, and does R explain A?

:::widget flow
{"title": "Tackling an assertion and reason item", "layout": "chain", "nodes": [{"id": "n0", "label": "Is A true?", "detail": "Judge it alone"}, {"id": "n1", "label": "Is R true?", "detail": "Judge it alone"}, {"id": "n2", "label": "Does R explain A?", "detail": "Only if both are true"}, {"id": "n3", "label": "Pick the code", "detail": "Match your three judgements to the options"}]}
:::

The trap is the third question. "RAM is volatile" is true. "RAM is faster than a hard disk" is true as well. But speed is not **why** it forgets. It forgets because it needs power to hold its data. For more examples see [[the clinical and general question sets -> exam-prep/5.1]].

### Four other forms
- **Two statements**: judge each one alone, as if the other were not there.
- **Match the lists**: begin with the pair you are surest of, and cross out all options without it.
- **"A, B and D only"**: write true or false beside each statement first. Then look at the options.
- **Put in order**: fix the first and the last. Often only one option is left.

### One of each, worked
Cover the answers and try.

:::widget worked
{"title": "Working through the formats", "steps": [{"q": "Assertion (A): Kyoto Protocol imposed binding targets on all countries. Reason (R): The Paris Agreement requires every country to submit an NDC. How do you answer?", "a": "A is false: Kyoto bound only developed (Annex I) countries. R is true. So the answer is 'A is false, but R is true'."}, {"q": "Match: (a) Lasswell, (b) Berlo, (c) Dance, (d) Osgood and Schramm with (i) SMCR, (ii) helical, (iii) circular, (iv) 'who says what in which channel'. Which pair fixes it fastest?", "a": "Lasswell-(iv) and Berlo-(i) are the surest. Then Dance-(ii), Osgood and Schramm-(iii). Answer: a-iv, b-i, c-ii, d-iii."}, {"q": "Arrange in chronological order: (A) Kothari Commission, (B) Wood's Despatch, (C) NEP 2020, (D) Radhakrishnan Commission, (E) Sadler Commission.", "a": "Wood's 1854, Sadler 1917-19, Radhakrishnan 1948-49, Kothari 1964-66, NEP 2020: B, E, D, A, C."}, {"q": "Which are accepted as pramanas by Nyaya? (A) pratyaksha (B) anumana (C) arthapatti (D) upamana (E) shabda. Options: A, B and C only; A, B, D and E only; A and B only; all five.", "a": "Nyaya accepts four: perception, inference, comparison and testimony. Answer: A, B, D and E only."}]}
:::

### When you have no idea
Even then, do not leave it blank, for nothing is taken away. Cross out what is surely wrong. Be careful with options that say "all" or "never". Then choose and go on.

:::recall
1. In an assertion-reason item, what extra judgement is needed when both are true? || Whether R correctly explains A.
2. What is the fastest way into a match-the-list item? || Fix the pair you are surest of first; it eliminates options.
:::

:::mcq
Q: Assertion (A): RAM is volatile memory. Reason (R): RAM is much faster than a hard disk. The correct answer is:
- Both A and R are true, and R is the correct explanation of A
- *Both A and R are true, but R is not the correct explanation of A
- A is true, but R is false
- A is false, but R is true
> Both are true. Speed does not explain why RAM loses its data; the need for power does. The option that says R explains A misses this. The options that call A or R false are wrong, since both are standard facts.

Q: Arrange in order: (A) Montreal Protocol (B) Stockholm Conference (C) Paris Agreement (D) Rio Earth Summit.
- A, B, D, C
- B, D, A, C
- D, B, A, C
- *B, A, D, C
> Stockholm 1972, Montreal 1987, Rio 1992, Paris 2015. The option that begins with A puts Montreal first. The one that begins B, D puts Rio before Montreal. The one that begins with D puts Rio before both.
:::
`;
