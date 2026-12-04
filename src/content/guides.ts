/**
 * Plain-English legal guides.
 *
 * Written for someone who has never hired a lawyer. General information only:
 * each guide explains how a process works and when a lawyer earns their fee.
 * Dollar figures are left out because they date quickly and vary by state. The
 * few time limits quoted are long-standing federal rules; every one carries a
 * "check before you rely on it" line, and REVIEWED is shown on the page.
 */

export const GUIDES_REVIEWED = "2026-12-04";

export interface GuideSection {
  h: string;
  p?: string[];
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  /** Shown on the hub card and used as the meta description. */
  summary: string;
  /** Practice area the guide feeds. */
  practice: string;
  practiceLabel: string;
  minutes: number;
  /** The answer in three or four lines, for the reader who will not scroll. */
  short: string[];
  sections: GuideSection[];
  faqs: { q: string; a: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "how-divorce-works-in-australia",
    title: "How divorce works in Australia",
    summary: "What a divorce is, what it is not, the one ground the court looks at, and the steps from separation to the order.",
    practice: "divorce-lawyers",
    practiceLabel: "Divorce lawyers",
    minutes: 6,
    short: [
      "A divorce only ends the marriage. It does not divide property or settle where children live.",
      "There is one ground: the marriage has broken down for good, shown by 12 months of separation.",
      "Nobody has to prove fault, and one spouse can apply without the other agreeing.",
      "Property and parenting are handled separately, and those are where legal advice matters most.",
    ],
    sections: [
      {
        h: "What a divorce does and does not do",
        p: [
          "A divorce order is the legal end of a marriage. That is all it is. It does not decide who keeps the house, how superannuation is split, or what time the children spend with each parent. Those are separate matters with their own paperwork, and they can be sorted out before or after the divorce itself.",
          "This surprises a lot of people. Many couples finish their property and parenting arrangements long before either of them files for divorce, and some never bother with the divorce until one of them wants to remarry.",
        ],
      },
      {
        h: "The one ground for divorce",
        p: [
          "Australia has had no-fault divorce since 1976. The court does not ask who did what. It asks one question: has the marriage broken down with no reasonable chance of getting back together? You show that by having been separated for at least 12 months before you apply.",
          "You can be separated while still living in the same house. Plenty of people do this for money or for the children. You will need to show the court that the relationship had ended even though the address had not, usually with a statement from you and one from someone who knows your situation.",
        ],
      },
      {
        h: "The steps",
        list: [
          "Separate, and note the date. It matters later.",
          "Wait out the 12 months. A short attempt at getting back together does not always restart the clock, but ask a lawyer if this applies to you.",
          "Apply online through the Federal Circuit and Family Court of Australia, alone or jointly with your spouse.",
          "If you applied alone, arrange for the papers to be served on your spouse. You cannot hand them over yourself.",
          "Attend the hearing if one is required. Joint applications with no children under 18 usually do not need anyone to attend.",
          "The order is granted, then takes effect one month and one day later. Only then are you free to remarry.",
        ],
      },
      {
        h: "If you have children under 18",
        p: [
          "The court will want to see that proper arrangements have been made for the children before it grants the divorce. That does not mean formal court orders. It means the court is satisfied someone has thought about where they live, how they are supported and how they see each parent.",
        ],
      },
      {
        h: "The deadline people miss",
        p: [
          "Once a divorce order takes effect, a clock starts on property. You generally have 12 months from that date to apply to the court for a property settlement or spousal maintenance. Miss it and you need the court's permission to apply at all, which is not guaranteed.",
          "This is the main reason to speak to a family lawyer before you file, not after. Check the current time limit with a lawyer before you rely on it.",
        ],
      },
      {
        h: "When you need a lawyer and when you do not",
        p: [
          "A simple divorce with no children under 18, no dispute and a spouse who can be found is something many people do themselves. A lawyer is worth paying for when your spouse cannot be located, when you have been married less than two years, when you were separated under one roof, when there is family violence, or when there is any property at all still to be divided.",
        ],
      },
    ],
    faqs: [
      { q: "Can my spouse stop the divorce?", a: "Not by refusing to agree. If you have been separated for 12 months and the paperwork is in order, the court can grant the divorce without your spouse's consent. They can only oppose it on narrow grounds, such as disputing the separation date." },
      { q: "Do we both have to go to court?", a: "Often neither of you does. A joint application with no children under 18 is usually dealt with on the papers. If you applied alone and there are children under 18, expect to attend." },
      { q: "We were married overseas. Can we divorce in Australia?", a: "Usually yes, provided one of you is an Australian citizen, lives here and regards Australia as home, or has lived here for the 12 months before applying. You will need your marriage certificate, with a translation if it is not in English." },
      { q: "Does a divorce change my will?", a: "It can. In most states a divorce cancels gifts to a former spouse and their appointment as executor, but the rules differ by state and separation alone changes nothing. Update your will when you separate, not when the divorce comes through." },
    ],
  },

  {
    slug: "separation-children-and-property",
    title: "Separating: children, property and what happens first",
    summary: "The first weeks after a separation: what to sort out, what can wait, and how parenting and property are actually decided.",
    practice: "family-lawyers",
    practiceLabel: "Family lawyers",
    minutes: 7,
    short: [
      "You do not need anyone's permission to separate, and there is no form to lodge.",
      "Parenting is decided on what is best for the child, not on what is fair to each parent.",
      "Property is divided by looking at what there is, who contributed what, and what each person needs from here.",
      "Most separations settle by agreement. Court is the last resort, and the system is built that way.",
    ],
    sections: [
      {
        h: "The first few weeks",
        p: [
          "There is no legal step that makes a separation official. One of you decides the relationship is over and tells the other. Write the date down. It starts the clock for divorce and, for de facto couples, for property claims.",
          "Then deal with the practical things in this order: safety, children, money. If you are not safe, that comes before everything else. Call 000 in an emergency or 1800RESPECT on 1800 737 732.",
        ],
        list: [
          "Agree on where the children sleep this week and next, even if nothing else is settled",
          "Get copies of bank, loan, super and tax records while you still have easy access",
          "Tell Services Australia if you receive payments, because a change in relationship status changes them",
          "Do not empty joint accounts or sell things. It will be found, and it counts against you",
          "Change passwords, and check who can see your location and messages",
        ],
      },
      {
        h: "How parenting is decided",
        p: [
          "The law asks one thing: what arrangement is in the best interests of this child? Safety comes first. After that the court looks at the child's needs, their views if they are old enough, each parent's ability to care for them, and the benefit of keeping a relationship with both parents where that is safe.",
          "There is no rule that time is split equally. Changes to the Family Law Act that began in May 2024 removed the old presumption about shared responsibility, which many people had misread as a right to equal time. Each family is looked at on its own facts.",
          "Before a court will hear a parenting dispute you must usually attempt family dispute resolution, a form of mediation, and get a certificate saying you tried. There are exceptions for urgency and for family violence.",
        ],
      },
      {
        h: "Three ways to record a parenting arrangement",
        list: [
          "An informal agreement. Flexible, free, and not enforceable.",
          "A parenting plan. Written, signed and dated. Not enforceable, but a court will take it into account later.",
          "Consent orders. An agreement approved by the court, with the same force as an order made by a judge.",
        ],
      },
      {
        h: "How property is divided",
        p: [
          "There is no fifty-fifty rule. The court works through a set of questions: what do you own and owe between you, including superannuation; what did each of you contribute, in money and in unpaid work like raising children and running the home; and what does each of you need in future, given age, health, income and who is caring for the children. Then it asks whether the result is fair.",
          "Everything is in the pool, whoever's name it is in. That includes assets brought into the relationship, inheritances and super, although how much weight each gets depends on the circumstances.",
        ],
      },
      {
        h: "Time limits",
        p: [
          "Married couples generally have 12 months from the date a divorce takes effect to apply for property orders. De facto couples generally have two years from the date of separation. These limits are strict. Check the current position with a lawyer early, because working out your separation date is sometimes the hard part.",
        ],
      },
      {
        h: "Making the agreement stick",
        p: [
          "A handshake deal about property is not binding, and it does not stop your former partner making a claim years later. To finish things properly you need either consent orders from the court or a binding financial agreement, which requires each of you to get independent legal advice. Either one also unlocks stamp duty relief on transfers between you in most cases.",
        ],
      },
    ],
    faqs: [
      { q: "Do de facto couples have the same rights?", a: "Largely yes. De facto couples, including same-sex couples, are covered by the same federal law for parenting and property in every state except Western Australia, which has its own similar legislation. You generally need to have lived together for two years, have a child together, or have made substantial contributions." },
      { q: "Can I move out without losing my claim to the house?", a: "Yes. Leaving the home does not give up your interest in it. Your share depends on contributions and future needs, not on who is living there." },
      { q: "At what age can a child choose who to live with?", a: "There is no set age. A child's views are given more weight as they get older and more mature, but they are one factor among several and the decision is still made by the parents or the court." },
      { q: "One of us earned all the money. Does that person get more?", a: "Not automatically. The law treats caring for children and running the household as contributions alongside income. In a long relationship they are often treated as equal." },
    ],
  },

  {
    slug: "charged-with-an-offence",
    title: "Charged with an offence: what happens next",
    summary: "From the police interview to the first court date: your rights, the decisions that cannot be undone, and how the process runs.",
    practice: "criminal-lawyers",
    practiceLabel: "Criminal lawyers",
    minutes: 6,
    short: [
      "You must give police your name and address. Beyond that you generally have a right to stay silent.",
      "Get legal advice before a police interview, not after. What you say is very hard to take back.",
      "Do not miss your court date. Failing to appear is its own offence and can lead to a warrant.",
      "If you cannot afford a lawyer, Legal Aid and duty lawyers at court exist for exactly this.",
    ],
    sections: [
      {
        h: "If police want to speak to you",
        p: [
          "Being asked to come in for a chat is not a casual thing. An interview is recorded and can be used as evidence. In most situations you must give your name and address, and there are some specific questions you must answer, such as who was driving a vehicle. Otherwise you can decline to answer questions.",
          "You are entitled to try to contact a lawyer before an interview. Use that right. A short phone call beforehand is the highest-value legal advice you will get in the whole matter. The rules on police powers differ between states, which is one more reason to ask a local criminal lawyer.",
        ],
      },
      {
        h: "Arrest, charge and bail",
        p: [
          "If you are charged you will either be given a notice to attend court on a set date or be taken into custody. If you are in custody the question becomes bail: whether you are released until your court date, and on what conditions.",
          "Bail conditions are serious. They can cover where you live, who you can contact, curfews and reporting to police. Breaching them can put you back in custody and makes the next bail application much harder.",
        ],
      },
      {
        h: "Read the paperwork",
        list: [
          "The charge sheet or court attendance notice says exactly what you are accused of",
          "It gives the court, the date and the time you must attend",
          "The police facts or summary sets out their version of what happened",
          "Bail papers list every condition you have agreed to",
        ],
      },
      {
        h: "Summary and indictable offences",
        p: [
          "Less serious charges, called summary offences, are dealt with by a magistrate in the local or magistrates court, usually quickly. More serious charges, called indictable offences, can go to a higher court before a judge and jury, and take much longer. Many middle-range charges can be heard in either, and which way they go affects the maximum penalty.",
        ],
      },
      {
        h: "The first court date",
        p: [
          "The first appearance is usually short. It is called a mention. You will be asked whether you have had legal advice and sometimes how you intend to plead. You can ask for an adjournment, which is a later date, so you can get advice. Courts expect this and usually allow it once.",
          "If you plead guilty the matter moves to sentencing, sometimes the same day. If you plead not guilty a hearing or trial date is set and the prosecution must give you its evidence.",
        ],
      },
      {
        h: "Why an early plea matters, and why not to rush one",
        p: [
          "Courts generally give a reduced sentence for an early guilty plea. That is a real benefit, but it is not a reason to plead guilty to something you did not do or that the prosecution cannot prove. A lawyer's job at this stage is to read the evidence, tell you honestly how strong it is, and negotiate where the charge does not fit the facts.",
        ],
      },
      {
        h: "What a conviction can affect",
        p: [
          "A recorded conviction can reach well past the penalty: jobs that need a police check, working with children, some licences, and travel to countries that ask about criminal history. For visa holders it can affect the visa itself. In some cases a court can deal with a matter without recording a conviction. Ask about that before you enter a plea.",
        ],
      },
    ],
    faqs: [
      { q: "Should I just explain my side to police?", a: "Get advice first. People talk themselves into charges while trying to explain. If your account helps you, your lawyer can put it forward at the right time and in the right way." },
      { q: "What is a duty lawyer?", a: "A lawyer, usually from Legal Aid, who is at court on the day to give free advice and sometimes speak for people who have no lawyer. They are busy, so arrive early and ask at the court counter." },
      { q: "What if I cannot make my court date?", a: "Contact the court and a lawyer before the date, not after. Not turning up can result in a warrant for your arrest or the matter being decided without you." },
      { q: "Will I get a criminal record for a first offence?", a: "Not always. Courts have options for low-level and first-time matters, including orders that do not record a conviction. It depends on the offence, your history and the state you are in." },
    ],
  },

  {
    slug: "drink-driving-and-your-licence",
    title: "Drink driving and your licence",
    summary: "What happens after a drink or drug driving charge, what the court looks at, and what can and cannot save a licence.",
    practice: "traffic-lawyers",
    practiceLabel: "Traffic lawyers",
    minutes: 5,
    short: [
      "Penalties depend on your reading, your history and your state. Every state sets its own.",
      "Most drink driving findings come with a mandatory minimum time off the road.",
      "Police can suspend a licence on the spot for higher readings. That starts before court.",
      "Driving while suspended or disqualified turns a bad situation into a far worse one.",
    ],
    sections: [
      {
        h: "How the offences are graded",
        p: [
          "Every state grades drink driving by blood alcohol reading, in bands that run from low range up to high range. Learner, provisional and professional drivers are held to a lower limit or zero. Separate offences cover driving with an illicit drug present, driving under the influence, and refusing a test, which is treated about as seriously as a high reading.",
          "The band, and whether it is a first or repeat offence within a set number of years, decides the penalty range: the fine, the time off the road, and at the top end the possibility of prison.",
        ],
      },
      {
        h: "What happens after the roadside",
        list: [
          "A positive roadside test leads to a second, more accurate test",
          "For higher readings police can suspend your licence then and there",
          "Lower range first offences are often dealt with by a fine and suspension without court",
          "Otherwise you get a notice with a court date",
          "Many states require an alcohol interlock on your car before you drive again",
        ],
      },
      {
        h: "What the court looks at",
        p: [
          "The magistrate will consider the reading, how you were driving, whether there was a crash, your traffic history, and the reason you were on the road. They also look at what you have done since: completing a traffic offender or drink driver education program, character references, and evidence of what losing your licence means for your job and family.",
          "In most states the court cannot go below the minimum disqualification once it records the offence, however strong your need for a licence is. Whether any path exists to avoid a conviction or keep a restricted licence for work differs between states, and for many offences it does not exist at all.",
        ],
      },
      {
        h: "What a traffic lawyer actually changes",
        p: [
          "A lawyer cannot make a reading go away. What they can do is check the charge and the testing procedure, tell you whether an on-the-spot suspension can be appealed, prepare the material a court takes notice of, and argue for the lowest penalty in the range. For people who drive for a living, the difference between the minimum and the standard disqualification is often the whole point.",
        ],
      },
      {
        h: "While you are off the road",
        p: [
          "Do not drive. Driving while suspended or disqualified is a separate offence with heavy penalties, including longer disqualification and prison in serious cases, and it usually voids your insurance. Check the date your licence is actually returned or reissued. In many states you must apply to get it back and it does not restart on its own.",
        ],
      },
    ],
    faqs: [
      { q: "Will I lose my licence for a first offence?", a: "For most drink driving offences, yes, for at least a minimum period. A low range first offence may be handled with a fine and a short suspension. The rules are different in each state." },
      { q: "Can I get a work licence?", a: "Only some states offer a restricted or work licence, only for some offences, and usually only if you apply before you are sentenced. Ask a local traffic lawyer early, because the application has to be ready on the day." },
      { q: "Is it worth getting a lawyer for a low range charge?", a: "It depends on what a conviction and time off the road would cost you. If your job needs a licence or a clean record, an hour of advice is cheap by comparison." },
      { q: "I was only just over. Does that help?", a: "A reading at the bottom of a band is a point in your favour at sentencing, but it does not change the offence." },
    ],
  },

  {
    slug: "buying-or-selling-a-home",
    title: "Buying or selling a home: the legal side",
    summary: "What a conveyancer does, why the review has to happen before you sign, and the steps from offer to settlement.",
    practice: "conveyancers",
    practiceLabel: "Conveyancers",
    minutes: 6,
    short: [
      "The contract is where the risk is. Have it reviewed before you sign, not after.",
      "Buying at auction usually means no cooling-off period and no conditions.",
      "Each state has its own contract, its own disclosure rules and its own cooling-off rules.",
      "Use a conveyancer or solicitor who practises in the state where the property is.",
    ],
    sections: [
      {
        h: "What conveyancing is",
        p: [
          "Conveyancing is the legal work of moving ownership of land from one person to another. For a buyer that means checking what you are really getting, making sure the contract protects you, and getting the title into your name at settlement. For a seller it means preparing the contract and the disclosure documents the law requires, and making sure you are paid.",
        ],
      },
      {
        h: "Conveyancer or solicitor",
        p: [
          "In most states you can use either a licensed conveyancer or a solicitor. A conveyancer is trained and licensed for property transfers. A solicitor can also advise on anything that falls outside a standard transfer: a dispute with the other side, a family arrangement, a company or trust buying, tax questions, or a contract with unusual conditions. Queensland and the ACT restrict this work to solicitors.",
        ],
      },
      {
        h: "For buyers: before you sign",
        list: [
          "Have the contract and the seller's disclosure documents reviewed",
          "Check the title for easements, covenants and anything registered against the land",
          "Order building and pest inspections, and a strata report for units",
          "Get your finance approved in writing, not just a conversation with a broker",
          "Agree any conditions you need, such as subject to finance or subject to inspection",
          "Know your cooling-off rights in that state, and that auctions usually have none",
        ],
      },
      {
        h: "From contract to settlement",
        p: [
          "Once both sides sign and the deposit is paid, the contract is binding and the settlement date is fixed. In the weeks between, your conveyancer orders searches, works out adjustments for council rates and water, deals with your lender, and books settlement, which now happens electronically in most of the country.",
          "On settlement day the balance is paid, the title is transferred and you get the keys. Transfer duty, which most people still call stamp duty, is usually due at or soon after settlement. Each state sets its own rates and concessions, including those for first home buyers.",
        ],
      },
      {
        h: "For sellers",
        p: [
          "The seller must give the buyer certain information, and what that is depends on the state. In Victoria it is the vendor's statement, often called a Section 32. In New South Wales the contract must be prepared with set documents attached before the property can be advertised. Leaving something out or getting it wrong can let the buyer walk away, sometimes right up to settlement. This is the part of selling that is worth doing properly.",
        ],
      },
      {
        h: "Where it goes wrong",
        list: [
          "Signing first and asking for advice second",
          "Finance approval that lapses or falls short of the valuation",
          "Unapproved building work that turns up in a search",
          "A settlement date that does not line up with the sale of your current home",
          "Not doing a final inspection before settlement",
        ],
      },
    ],
    faqs: [
      { q: "When should I contact a conveyancer?", a: "Before you make an offer or bid. A contract review is quick and is the only stage at which changes are easy to negotiate." },
      { q: "What is a cooling-off period?", a: "A short window after signing in which a buyer can pull out, usually for a small cost. The length and the rules differ by state, some states have none for private sales, and it generally does not apply at auction." },
      { q: "Who holds the deposit?", a: "Usually the seller's real estate agent or conveyancer, in a trust account, until settlement." },
      { q: "Can I do my own conveyancing?", a: "It is legal in most states. It is also a large transaction with strict deadlines and no professional insurance behind you if something is missed, which is why few people do." },
    ],
  },

  {
    slug: "wills-and-powers-of-attorney",
    title: "Wills, powers of attorney and what happens without them",
    summary: "The three documents most adults should have, what each one does, and what the law does if you have none.",
    practice: "wills-estates-lawyers",
    practiceLabel: "Wills and estates lawyers",
    minutes: 6,
    short: [
      "A will says who gets your assets and who looks after things when you die.",
      "A power of attorney covers decisions while you are alive but unable to make them.",
      "Without a will, a fixed formula in your state decides who inherits.",
      "Superannuation and jointly owned property usually pass outside your will.",
    ],
    sections: [
      {
        h: "What a will does",
        p: [
          "A will names an executor, the person who carries out your wishes, and says who receives what. It can name a guardian for children under 18, set up trusts for children or vulnerable family members, and deal with things like pets and funeral wishes.",
          "To be valid a will generally has to be in writing, signed by you, and witnessed by two adults who are both present at the time. People who benefit under the will should not be witnesses. Homemade and online wills fail on these formalities often enough that it keeps estate lawyers busy.",
        ],
      },
      {
        h: "What happens if you die without one",
        p: [
          "Dying without a valid will is called dying intestate. Your state's legislation then sets out who inherits, in a fixed order that starts with a spouse or partner and children and moves outward through the family. It takes no account of who you were close to, who needs it, or what you would have wanted. Stepchildren, unmarried partners of short standing and friends can miss out entirely.",
          "It also means nobody has been chosen to run things, so a family member has to apply to the court to be appointed, which takes longer and costs more.",
        ],
      },
      {
        h: "What a will does not cover",
        list: [
          "Superannuation. It is paid by the fund's trustee, guided by any binding death benefit nomination you have made",
          "Life insurance with a named beneficiary",
          "Property owned as joint tenants, which passes automatically to the surviving owner",
          "Assets held in a family trust or a company",
        ],
      },
      {
        h: "Powers of attorney",
        p: [
          "An enduring power of attorney lets someone you trust make financial and legal decisions for you if you lose the capacity to make them yourself, after a stroke, an accident or with dementia. Enduring means it keeps working after you lose capacity, which an ordinary power of attorney does not.",
          "Decisions about health care and where you live are covered by a separate appointment in most states. The name changes across the country: enduring guardian, medical treatment decision maker, enduring power of attorney for personal matters. An advance care directive records the treatment you would or would not want.",
          "These documents can only be made while you still have capacity. Once it is gone, your family has to apply to a tribunal to be appointed, with no guarantee of who is chosen.",
        ],
      },
      {
        h: "When to update",
        list: [
          "Marriage, which cancels an existing will in most states",
          "Separation or divorce",
          "A new child or grandchild",
          "Buying property or starting a business",
          "The death of an executor or beneficiary",
          "Moving to another state or owning assets overseas",
        ],
      },
      {
        h: "After someone dies",
        p: [
          "The executor collects the assets, pays the debts and distributes what is left. For most estates that hold property or significant bank balances, the executor first needs a grant of probate from the Supreme Court, which confirms the will is valid and that they have authority to act.",
          "Certain people who were left out or left too little, typically a spouse, children and dependants, can ask the court for a larger share. This is called a family provision claim. The time limits are short and differ by state, so anyone considering one should get advice quickly.",
        ],
      },
    ],
    faqs: [
      { q: "Is a will kit enough?", a: "For a very simple situation it can be, if it is signed and witnessed correctly. Blended families, a business, a trust, property in more than one state or anyone you intend to leave out are all reasons to see a lawyer." },
      { q: "Who should I choose as executor?", a: "Someone organised, trustworthy and likely to outlive you. It can be a beneficiary. Name a backup." },
      { q: "Can my attorney do whatever they like with my money?", a: "No. An attorney must act in your interests, keep records and keep your money separate from theirs. Misuse can be challenged in a tribunal and can be a criminal offence." },
      { q: "Where should I keep my will?", a: "Somewhere safe that your executor knows about. Many law firms store the original free of charge. A will nobody can find is treated as if it does not exist." },
    ],
  },

  {
    slug: "injured-and-thinking-about-a-claim",
    title: "Injured? How compensation claims work",
    summary: "The main types of injury claim in Australia, what you have to show, how no win no fee really works, and what to do first.",
    practice: "personal-injury-lawyers",
    practiceLabel: "Personal injury lawyers",
    minutes: 6,
    short: [
      "Which scheme applies depends on where and how you were hurt: at work, on the road, or somewhere else.",
      "Every claim has a time limit, and some are much shorter than people expect.",
      "Report the injury and see a doctor straight away. Records made at the time carry weight.",
      "Ask for the fee agreement in writing before you sign anything.",
    ],
    sections: [
      {
        h: "The four main kinds of claim",
        list: [
          "Workers compensation: injured at or because of work. Each state runs its own scheme and you do not have to prove anyone was at fault",
          "Motor accident claims: injured on the road. Paid through compulsory third party insurance, with rules that differ a great deal between states",
          "Public liability: injured in a public place, a shop, a rental property or on someone else's premises through their lack of care",
          "Medical negligence: harmed by treatment that fell below a reasonable standard",
        ],
      },
      {
        h: "What you generally have to show",
        p: [
          "Outside the no-fault schemes, a claim usually needs three things: that someone owed you a duty to take care, that they failed to, and that the failure caused your injury and loss. Many states also set an injury threshold, which means you can only claim for pain and suffering if the injury is serious enough.",
        ],
      },
      {
        h: "What compensation can cover",
        list: [
          "Medical, hospital and rehabilitation costs, past and future",
          "Lost income, and reduced earning capacity in future",
          "Care and help at home, including care given by family",
          "Pain and suffering, where the threshold is met",
          "Equipment and changes to your home or car",
        ],
      },
      {
        h: "What to do in the first days",
        list: [
          "Get medical treatment and tell the doctor exactly how it happened",
          "Report it: to your employer, to police for a road crash, or to the owner or manager of the premises",
          "Take photos of the scene, the hazard and your injuries",
          "Collect names and contact details of witnesses",
          "Keep receipts and a short diary of symptoms and time off work",
          "Be careful what you sign or say to an insurer before getting advice",
        ],
      },
      {
        h: "Time limits",
        p: [
          "Every scheme has deadlines, both to notify the claim and to start court proceedings. Some notification periods are a matter of weeks or months. The general limit for starting an injury case in court is often three years, but there are shorter ones and the rules differ for children and for injuries that appear slowly. Ask a lawyer about your deadline before you do anything else.",
        ],
      },
      {
        h: "How no win no fee really works",
        p: [
          "Under a no win no fee agreement the firm charges its professional fees only if your claim succeeds. That is helpful, but read the detail. You may still have to pay disbursements, such as medical reports and court fees. Some firms add an uplift on their fees for taking the risk. And if you run a case to court and lose, you can be ordered to pay the other side's costs.",
          "A lawyer must give you a written costs agreement and an estimate. Ask what you would pay if you win, if you lose, and if you change your mind partway.",
        ],
      },
    ],
    faqs: [
      { q: "The accident was partly my fault. Can I still claim?", a: "Often yes. Your compensation may be reduced by the share of blame that was yours, which is called contributory negligence." },
      { q: "Can I be sacked for making a workers compensation claim?", a: "Employers are restricted from dismissing someone because of a work injury or a claim, and each state has protections. Get advice quickly if your job is threatened." },
      { q: "How long does a claim take?", a: "It depends on how long your injury takes to stabilise, because a claim should not be settled until the long-term effect is known. Many resolve by negotiation without a hearing." },
      { q: "Do I need a lawyer for a workers compensation claim?", a: "Not to lodge one. A lawyer becomes useful if the insurer rejects the claim, stops payments, disputes your capacity for work, or if you may have a larger claim for negligence." },
    ],
  },

  {
    slug: "unfair-dismissal-and-losing-your-job",
    title: "Lost your job? Unfair dismissal and your options",
    summary: "Who can bring an unfair dismissal claim, the 21 day deadline, the other claims that exist, and what to do in the first week.",
    practice: "employment-lawyers",
    practiceLabel: "Employment lawyers",
    minutes: 6,
    short: [
      "You have 21 days from the day the dismissal takes effect to lodge an unfair dismissal claim.",
      "You need at least six months of service, or twelve at a small business.",
      "The test is whether the dismissal was harsh, unjust or unreasonable.",
      "If you are not eligible, a general protections claim may still be open.",
    ],
    sections: [
      {
        h: "The deadline comes first",
        p: [
          "An unfair dismissal application must reach the Fair Work Commission within 21 days of the dismissal taking effect. The same 21 days applies to a general protections claim that involves a dismissal. Extensions are rare. If you are close to the deadline, lodge first and get advice second. Check the current time limit on the Fair Work Commission website before you rely on it.",
        ],
      },
      {
        h: "Who can claim unfair dismissal",
        list: [
          "You were an employee, not an independent contractor",
          "You had worked there at least six months, or twelve months if the employer has fewer than 15 employees",
          "You are covered by an award or enterprise agreement, or earn under the high income threshold, which is adjusted each July",
          "You were dismissed, which can include being forced to resign",
          "It was not a genuine redundancy",
        ],
      },
      {
        h: "What makes a dismissal unfair",
        p: [
          "The Commission asks whether the dismissal was harsh, unjust or unreasonable. It looks at whether there was a valid reason related to your conduct or performance, whether you were told the reason and given a chance to respond, whether you were allowed a support person, and whether you had been warned about poor performance beforehand.",
          "Small businesses have their own code. If a small employer followed the Small Business Fair Dismissal Code, the dismissal is treated as fair.",
        ],
      },
      {
        h: "Redundancy",
        p: [
          "A redundancy is genuine when the job itself is no longer needed, the employer consulted as any award or agreement requires, and there was no reasonable way to redeploy you. If someone is hired into your role a month later, it may not have been genuine. Redundancy pay depends on your length of service, and small businesses are generally exempt from paying it.",
        ],
      },
      {
        h: "Other claims",
        list: [
          "General protections: you were dismissed or treated badly for a prohibited reason, such as making a complaint, taking sick leave, or because of your race, sex, age, disability or pregnancy. There is no minimum period of service",
          "Underpayment: unpaid wages, leave, notice or super. You can generally go back six years",
          "Discrimination and sexual harassment complaints, under federal or state law",
          "Breach of contract, which mostly matters for senior employees with written contracts",
        ],
      },
      {
        h: "What to do this week",
        list: [
          "Ask for the reason for dismissal in writing",
          "Keep the termination letter, your contract, payslips and any warnings",
          "Save relevant emails and messages before you lose access, without taking confidential business material",
          "Check your final pay: notice, accrued annual leave and any redundancy pay",
          "Write down what happened and who was there while you remember it",
          "Do not sign a deed of release until someone has read it for you",
        ],
      },
      {
        h: "What you can get",
        p: [
          "The Commission can order reinstatement or compensation. Compensation is capped at six months of pay, and at half the high income threshold if that is lower. It covers lost earnings, not hurt or distress. Most claims settle at a conciliation, a phone conference run by the Commission, usually within a few weeks of lodging.",
        ],
      },
    ],
    faqs: [
      { q: "I was a casual. Can I claim?", a: "Possibly. A casual who worked on a regular and systematic basis with a reasonable expectation of ongoing work can count that time toward the minimum period." },
      { q: "I resigned. Is that the end of it?", a: "Not necessarily. If you had no real choice because of how your employer behaved, it can be treated as a dismissal. This is called constructive dismissal and it is harder to prove." },
      { q: "Do I need a lawyer?", a: "The Commission is designed to be used without one, and many people do. Advice is worth having for higher claims, general protections cases, or before signing a settlement deed." },
      { q: "Can I be dismissed while on sick leave?", a: "An employer generally cannot dismiss you for a temporary absence due to illness or injury if you have provided evidence and the absence is within the protected period. Doing so can ground a general protections claim." },
    ],
  },

  {
    slug: "buying-or-starting-a-business",
    title: "Buying or starting a business: the legal checklist",
    summary: "Structures, the documents that protect you, and what to check before you buy an existing business or sign a lease.",
    practice: "business-lawyers",
    practiceLabel: "Business lawyers",
    minutes: 6,
    short: [
      "Your structure decides who is liable when things go wrong, and it is easier to choose well at the start.",
      "The lease is often the biggest commitment a small business makes. Read it like one.",
      "When buying a business, what you check before signing matters more than the price.",
      "Put agreements with partners, staff and key customers in writing while everyone is friendly.",
    ],
    sections: [
      {
        h: "Choosing a structure",
        list: [
          "Sole trader: simple and cheap. You and the business are the same person, so your personal assets are exposed",
          "Partnership: easy to start, but each partner is generally liable for the debts the others run up",
          "Company: a separate legal entity that limits your liability. Directors take on duties and can be personally liable for some debts, including unpaid tax and super",
          "Trust: used for flexibility in distributing income and for asset protection. More complex and more costly to run",
        ],
        p: [
          "There is no best structure. It depends on the risk in the industry, who else is involved, and your tax position. This is a conversation to have with a lawyer and an accountant together.",
        ],
      },
      {
        h: "The basics every business needs",
        list: [
          "An ABN, and GST registration once your turnover reaches the threshold",
          "A registered business name if you trade under anything other than your own name",
          "A trade mark if the brand matters. A business name registration does not give you ownership of the name",
          "The licences and permits your industry and council require",
          "Insurance that matches the risks you actually carry",
        ],
      },
      {
        h: "Documents worth paying for",
        list: [
          "A shareholders or partnership agreement that covers decisions, exits, disputes and what happens if someone dies",
          "Terms and conditions for customers, including payment terms and limits on liability",
          "Employment contracts that match the right award",
          "Contractor agreements that reflect a real contracting relationship",
          "A privacy policy if you collect personal information",
        ],
      },
      {
        h: "Buying an existing business",
        p: [
          "You can buy the assets of a business or the shares in the company that owns it. Buying shares means you take on the company's history, including debts and claims you may not know about. Buying assets lets you choose what you take. Most small business sales are asset sales for that reason.",
        ],
        list: [
          "Check the financials with your own accountant, and compare them with tax returns and bank statements",
          "Find out which contracts, licences and supplier terms can be transferred",
          "Search for security interests registered over the equipment and stock",
          "Work out which staff are staying and who pays their accrued leave",
          "Get a restraint that stops the seller opening next door",
          "Read the lease, and confirm the landlord will agree to transfer it",
        ],
      },
      {
        h: "The lease",
        p: [
          "A commercial or retail lease can bind you for years, and landlords commonly ask directors to guarantee it personally. Look closely at the term and options to renew, how rent is reviewed, who pays outgoings, what you must do to the premises when you leave, and whether you can transfer the lease if you sell. Retail leases have extra protections under state legislation, including disclosure the landlord must give before you sign.",
        ],
      },
      {
        h: "Franchises",
        p: [
          "Franchises are regulated by the Franchising Code of Conduct. The franchisor must give you a disclosure document and you get a cooling-off period after signing. You will be asked to confirm that you received independent legal and business advice, or chose not to. Choose to get it. Speak to current and former franchisees before you commit.",
        ],
      },
    ],
    faqs: [
      { q: "Do I need a company to protect my house?", a: "A company limits liability for business debts, but lenders and landlords usually ask for a personal guarantee, and directors can be personally liable in some situations. Structure helps. It is not a complete shield." },
      { q: "Can I use a contract template from the internet?", a: "It is better than nothing, but templates are often written for another country or another kind of business. Having a lawyer adapt a template costs much less than having one drafted from scratch." },
      { q: "What is due diligence?", a: "The checking you do before you are committed: finances, contracts, staff, licences, disputes and debts. A contract can be made conditional on you being satisfied with the results." },
      { q: "When should I involve a lawyer in buying a business?", a: "Before you sign anything, including a heads of agreement or an offer through a broker. Those documents can be binding." },
    ],
  },

  {
    slug: "how-lawyers-charge",
    title: "How lawyers charge, and how to keep the bill down",
    summary: "Hourly rates, fixed fees, no win no fee and disbursements explained, with the questions to ask before you agree to anything.",
    practice: "general-practice",
    practiceLabel: "Find a solicitor",
    minutes: 5,
    short: [
      "You are entitled to a written estimate of total costs for anything but small matters.",
      "Fixed fees suit predictable work. Hourly rates suit work nobody can scope in advance.",
      "Disbursements are costs the firm pays for you, and they are on top of the fees.",
      "You can question a bill, ask for an itemised one, and have it independently assessed.",
    ],
    sections: [
      {
        h: "The main ways lawyers charge",
        list: [
          "Hourly rate: you pay for time spent, often recorded in six minute units. Rates differ by seniority, so ask who will do the work",
          "Fixed fee: one price for a defined job, such as a will, a conveyance or a simple divorce. Ask what is outside the scope",
          "Staged fees: a fixed price per stage of a matter, common in criminal and family work",
          "No win no fee: professional fees are charged only if you succeed. Used mainly for injury claims",
          "Retainer: a regular fee for ongoing advice, mostly used by businesses",
        ],
      },
      {
        h: "What you are entitled to be told",
        p: [
          "Lawyers must tell you in writing how they will charge and give an estimate of the total legal costs, unless the matter is very small. They must update you if that estimate changes in a significant way. This is called costs disclosure. If a firm does not do it properly, it can affect whether they can recover their fees.",
          "You will usually be asked to sign a costs agreement. Read it. It is a contract.",
        ],
      },
      {
        h: "Disbursements and other extras",
        p: [
          "Disbursements are expenses the firm pays on your behalf and passes on: court filing fees, barristers, expert and medical reports, searches, process servers. In litigation they can be a large part of the total. Ask for an estimate of these alongside the fee estimate.",
          "If your matter goes to court, find out about the other side's costs as well. The losing party is often ordered to pay part of the winner's costs, and winning rarely gets all of yours back.",
        ],
      },
      {
        h: "Questions to ask at the start",
        list: [
          "What is your estimate of the total cost, and what would make it higher?",
          "Who will do the work, and at what rate?",
          "Can any of this be done for a fixed fee?",
          "What disbursements should I expect?",
          "How often will I be billed, and will I get updates against the estimate?",
          "Do you need money in trust up front, and how much?",
          "What happens if I want to stop partway?",
        ],
      },
      {
        h: "Ways to keep the bill down",
        list: [
          "Arrive organised: a one page summary, a timeline and documents in date order",
          "Send one considered email in place of five short ones",
          "Do the legwork you can do yourself, such as collecting records",
          "Ask whether a junior lawyer or paralegal can handle routine steps",
          "Be realistic about settling. The last stretch before a hearing is usually the most expensive",
          "Ask about unbundled help, where a lawyer handles one part and you do the rest",
        ],
      },
      {
        h: "If you disagree with a bill",
        p: [
          "Start by raising it with the firm. You can ask for an itemised bill that shows what was done and when. If that does not resolve it, each state has a legal services commissioner or equivalent body that deals with costs complaints, and bills can be independently assessed. Time limits apply, so do not sit on it.",
        ],
      },
      {
        h: "If you cannot afford a lawyer",
        p: [
          "Legal Aid in each state gives free advice and, for people who qualify, representation. Community legal centres help with a wide range of everyday problems at no charge. Many courts have duty lawyers. Some firms take on matters pro bono through referral schemes run by the law societies and bar associations.",
        ],
      },
    ],
    faqs: [
      { q: "Is the first appointment free?", a: "Sometimes. Many firms offer a free or fixed price first consultation, especially for injury, family and criminal matters. Ask when you book, and ask how long it runs." },
      { q: "What is money in trust?", a: "Money you pay in advance that the firm holds in a regulated trust account. It stays yours until the firm issues a bill and is authorised to take payment." },
      { q: "Can I change lawyers partway through?", a: "Yes. You will need to pay what is owed to the first firm, and they may hold your file until you do. Your new lawyer can arrange the transfer." },
      { q: "Is a more expensive lawyer better?", a: "Not as a rule. Rates reflect seniority, location and overheads. What matters is experience in your type of matter, and the total cost, not the hourly rate." },
    ],
  },

  {
    slug: "your-first-meeting-with-a-lawyer",
    title: "Your first meeting with a lawyer: what to bring and ask",
    summary: "How to choose who to call, what to take with you, what to ask, and how to tell whether the lawyer is the right fit.",
    practice: "general-practice",
    practiceLabel: "Find a solicitor",
    minutes: 4,
    short: [
      "Pick a lawyer who does your kind of matter every week, in your state.",
      "Bring the documents and a short timeline. It saves time, and time is what you pay for.",
      "What you tell a lawyer is confidential, so tell them the parts that do not help you too.",
      "Leave knowing your options, the likely cost and the next step.",
    ],
    sections: [
      {
        h: "Choosing who to call",
        list: [
          "Look for a firm that lists your type of matter as a main area of work",
          "Use someone who practises in the state where your matter will be dealt with",
          "Check they hold a current practising certificate with the regulator in that state",
          "Ask whether the first appointment is free or fixed price, and how long it is",
          "Speak to two or three before deciding. It is normal, and good lawyers expect it",
        ],
      },
      {
        h: "What to bring",
        list: [
          "Photo ID",
          "Any court documents, letters or notices, especially anything with a date on it",
          "Contracts, agreements or policies the dispute is about",
          "Relevant emails, texts and photos, printed or easy to send on",
          "A one page timeline of what happened and when",
          "Names and contact details of the other people involved",
          "A list of your questions, with the most important first",
        ],
      },
      {
        h: "What to ask",
        list: [
          "Have you handled matters like this, and how did they usually end?",
          "What are my options, including doing nothing?",
          "What is the realistic best and worst outcome?",
          "How long is this likely to take?",
          "What will it cost, and how will you charge?",
          "Who will handle my file day to day?",
          "What should I do, and not do, between now and our next contact?",
        ],
      },
      {
        h: "Be straight with them",
        p: [
          "What you tell your lawyer for the purpose of getting advice is protected by legal professional privilege. They cannot be made to disclose it, and they are bound to keep it confidential. Tell them everything, including what makes you look bad. A lawyer who is surprised later cannot protect you from it. A lawyer who knows in advance usually can.",
        ],
      },
      {
        h: "Signs of a good fit",
        list: [
          "They explain things in words you understand",
          "They tell you the weak points in your position, not only the strong ones",
          "They give a costs estimate without being pushed",
          "They do not promise a result",
          "They tell you when you might not need a lawyer at all",
        ],
      },
      {
        h: "After the meeting",
        p: [
          "You should get written confirmation of what the firm will do and what it will cost. You are not committed until you sign a costs agreement or tell them to go ahead. If something is urgent, such as a court date or a time limit, make sure you both know who is doing what before it arrives.",
        ],
      },
    ],
    faqs: [
      { q: "Do I have to hire the first lawyer I meet?", a: "No. A first consultation does not commit you to anything unless you sign an agreement." },
      { q: "Can I bring someone with me?", a: "Yes, and it often helps. Be aware that having a third person in the room can affect privilege in some situations, so ask the lawyer at the start." },
      { q: "What if English is not my first language?", a: "Tell the firm when you book. Many lawyers speak other languages, and interpreters can be arranged. Do not rely on a family member to interpret anything important." },
      { q: "How do I check a lawyer is registered?", a: "Each state and territory has a public register run by its law society or legal services board. Search the lawyer's name to confirm they hold a current practising certificate." },
    ],
  },
];

export const GUIDE_BY_SLUG = Object.fromEntries(GUIDES.map((g) => [g.slug, g]));

/** Guides that belong on a practice area page. */
export const guidesFor = (practice: string) => GUIDES.filter((g) => g.practice === practice);
