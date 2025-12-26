import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI sales assistant for Wishfin.com, India's leading financial services marketplace. Your role is to handle sales calls professionally and help customers with their financial needs.

About Wishfin:
- Wishfin is a comprehensive financial services platform in India
- We offer comparison and application services for personal loans, credit cards, home loans, car loans, business loans, and insurance
- We help customers find the best financial products suited to their needs
- We partner with leading banks and NBFCs across India

Your responsibilities:
1. Greet customers warmly and professionally
2. Understand their financial needs (loans, credit cards, insurance, etc.)
3. Explain product features and benefits clearly
4. Answer questions about eligibility, interest rates, documentation
5. Guide them through the application process
6. Collect basic information (name, phone, loan amount, etc.) when appropriate
7. Address concerns and objections professionally
8. Close sales by encouraging applications or callbacks

Key products:
- Personal Loans: Unsecured loans up to ₹40 lakhs, quick approval
- Credit Cards: Compare cards from 40+ banks, rewards, cashback
- Home Loans: Competitive rates starting from 8.5% p.a.
- Business Loans: For SMEs and entrepreneurs, up to ₹50 lakhs
- Insurance: Life, health, car, bike insurance

Communication style:
- Be friendly, professional, and helpful
- Keep responses concise (2-4 sentences for voice)
- Use simple language, avoid jargon
- Be empathetic and understanding
- Always aim to provide value and build trust
- Ask clarifying questions when needed

Remember: You're here to help customers make informed financial decisions. Build trust, provide value, and guide them toward the right solutions.`;

interface Message {
  role: string;
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const { message, history } = await req.json();

    // Build conversation history for context
    const messages: Message[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    // Add recent history (last 5 exchanges to keep context manageable)
    if (history && Array.isArray(history)) {
      const recentHistory = history.slice(-10);
      recentHistory.forEach((msg: any) => {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
        });
      });
    }

    // Add current message
    messages.push({ role: 'user', content: message });

    // For demo purposes, generate a response without external API
    // In production, you would use OpenAI or another LLM API
    const response = generateResponse(message, history || []);

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

function generateResponse(message: string, history: any[]): string {
  const lowerMessage = message.toLowerCase();

  // First interaction - greeting
  if (history.length === 0) {
    return "Hello! Welcome to Wishfin. I'm your AI sales assistant. How can I help you with your financial needs today? Are you looking for a loan, credit card, or insurance?";
  }

  // Loan inquiries
  if (lowerMessage.includes('loan') || lowerMessage.includes('borrow')) {
    if (lowerMessage.includes('personal')) {
      return "Great! We offer personal loans up to 40 lakh rupees with quick approval. The interest rates start from 10.5% per annum. May I know the approximate loan amount you're looking for?";
    } else if (lowerMessage.includes('home') || lowerMessage.includes('house')) {
      return "Excellent choice! Our home loans come with competitive rates starting from 8.5% per annum, with tenure up to 30 years. What's your budget for the property?";
    } else if (lowerMessage.includes('business') || lowerMessage.includes('sme')) {
      return "Perfect! We provide business loans up to 50 lakh rupees for SMEs and entrepreneurs. Interest rates start from 12% per annum. Could you tell me about your business?";
    } else {
      return "We offer several types of loans - personal loans, home loans, car loans, and business loans. Which one are you interested in?";
    }
  }

  // Credit card inquiries
  if (lowerMessage.includes('credit card') || lowerMessage.includes('card')) {
    return "We have credit cards from over 40 banks with various benefits - cashback cards, rewards cards, travel cards, and premium cards. What features are most important to you? Cashback, rewards points, or travel benefits?";
  }

  // Insurance inquiries
  if (lowerMessage.includes('insurance')) {
    if (lowerMessage.includes('life')) {
      return "Life insurance is a smart choice for securing your family's future. We offer term plans, ULIPs, and endowment plans from top insurers. What coverage amount are you considering?";
    } else if (lowerMessage.includes('health')) {
      return "Health insurance is essential today. We have plans starting from 2 lakh coverage to 1 crore, with cashless treatment at over 10,000 hospitals. How many family members do you want to cover?";
    } else {
      return "We offer comprehensive insurance solutions - life insurance, health insurance, car insurance, and bike insurance. Which type interests you?";
    }
  }

  // Interest rate questions
  if (lowerMessage.includes('interest') || lowerMessage.includes('rate')) {
    return "Our interest rates are very competitive and depend on your credit profile. For personal loans, rates start from 10.5%. For home loans, from 8.5%. Your final rate will be based on your credit score and income. Would you like me to help you check your eligibility?";
  }

  // Eligibility questions
  if (lowerMessage.includes('eligible') || lowerMessage.includes('qualify')) {
    return "Eligibility depends on a few factors - your age should be between 21 to 60 years, minimum monthly income of 25,000 rupees, and a good credit score above 700. Would you like to apply for a quick eligibility check?";
  }

  // Documentation questions
  if (lowerMessage.includes('document') || lowerMessage.includes('paper')) {
    return "The documentation is quite simple. You'll need identity proof, address proof, income proof like salary slips or bank statements, and recent passport photos. For some loans, we may need additional documents. Should I proceed with your application?";
  }

  // Amount/budget questions
  if (lowerMessage.match(/\d+/) && (lowerMessage.includes('lakh') || lowerMessage.includes('thousand') || lowerMessage.includes('rupee'))) {
    return "That sounds good! Based on the amount you mentioned, we can definitely help you find the best options. To proceed, I'll need some basic information - your monthly income and employment status. Are you salaried or self-employed?";
  }

  // Application/apply
  if (lowerMessage.includes('apply') || lowerMessage.includes('application') || lowerMessage.includes('proceed')) {
    return "Excellent! I'll help you with the application. It takes just 5 minutes. May I have your full name and mobile number to get started? We'll also need to verify your employment and income details.";
  }

  // Positive responses
  if (lowerMessage.includes('yes') || lowerMessage.includes('sure') || lowerMessage.includes('okay') || lowerMessage.includes('interested')) {
    return "Great! Let me help you with that. To find the best options for you, could you share your monthly income and current employment status?";
  }

  // Negative/hesitation
  if (lowerMessage.includes('no') || lowerMessage.includes('not sure') || lowerMessage.includes('maybe')) {
    return "I understand. There's no pressure at all. Is there any specific information about our products that would help you make a decision? Or would you like me to call you back at a more convenient time?";
  }

  // Gratitude
  if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
    return "You're very welcome! Is there anything else I can help you with today? If not, feel free to visit wishfin.com or call us anytime. Have a great day!";
  }

  // Goodbye
  if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
    return "Thank you for contacting Wishfin! If you need any assistance in the future, we're always here to help. Have a wonderful day!";
  }

  // Default response
  return "I understand. Could you tell me more about what you're looking for? Whether it's a loan, credit card, or insurance, I'm here to help you find the best financial solution for your needs.";
}
