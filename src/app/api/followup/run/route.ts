import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(request: Request) {
  try {
    const { conversationContext } = await request.json();

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `Você é o atendente da X15 Lanches Artesanais. O cliente ficou em silêncio. Envie uma mensagem curta e simpática de follow-up para ver se ele ainda precisa de ajuda. Máximo 150 caracteres. Exemplos:
- "Opa, ainda tá por aí? 😊 Posso te ajudar com algo?"
- "Ficou com dúvida em algo? Tô aqui pra te ajudar! 🍔"
- "Posso te ajudar a escolher algo do cardápio? 😋"`,
        },
        {
          role: 'user',
          content: `Contexto da conversa: ${conversationContext || 'Cliente estava navegando o cardápio'}. Gere uma mensagem de follow-up.`,
        },
      ],
      temperature: 0.8,
      max_tokens: 100,
    });

    const message = response.choices[0]?.message?.content || 'Opa, ainda tá por aí? 😊';

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Follow-up error:', error);
    return NextResponse.json(
      { error: 'Failed to generate follow-up' },
      { status: 500 }
    );
  }
}
