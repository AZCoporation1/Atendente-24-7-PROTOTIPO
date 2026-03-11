import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

const MENU_ITEMS = [
  { name: 'X-Carne', category: 'lanche', price: 18.00, description: 'Hambúrguer artesanal de carne 150g', ingredients: 'Pão brioche, hambúrguer 150g, queijo, alface, tomate, maionese da casa', sort_order: 1 },
  { name: 'X-Frango', category: 'lanche', price: 17.00, description: 'Hambúrguer artesanal de frango', ingredients: 'Pão brioche, filé de frango desfiado, queijo, alface, tomate, maionese da casa', sort_order: 2 },
  { name: 'X-Linguiça', category: 'lanche', price: 19.00, description: 'Hambúrguer artesanal com linguiça', ingredients: 'Pão brioche, linguiça artesanal, queijo, alface, tomate, maionese da casa', sort_order: 3 },
  { name: 'X-15 Dog', category: 'lanche', price: 15.00, description: 'Hot dog especial X15', ingredients: 'Pão de hot dog, salsicha, purê, vinagrete, batata palha, ketchup, mostarda', sort_order: 4 },
  { name: 'X-Tilápia', category: 'lanche', price: 22.00, description: 'Hambúrguer artesanal de tilápia', ingredients: 'Pão brioche, filé de tilápia empanado, queijo, alface, tomate, molho tártaro', sort_order: 5 },
  { name: 'X-Bacon', category: 'lanche', price: 22.00, description: 'Hambúrguer artesanal com bacon', ingredients: 'Pão brioche, hambúrguer 150g, bacon crocante, queijo, alface, tomate, maionese da casa', sort_order: 6 },
  { name: 'X-Egg', category: 'lanche', price: 20.00, description: 'Hambúrguer com ovo', ingredients: 'Pão brioche, hambúrguer 150g, ovo, queijo, alface, tomate, maionese da casa', sort_order: 7 },
  { name: 'X-Tudo', category: 'lanche', price: 25.00, description: 'O mais completo da casa', ingredients: 'Pão brioche, hambúrguer 150g, bacon, ovo, queijo, presunto, alface, tomate, maionese da casa', sort_order: 8 },
  { name: 'Batata Frita Individual', category: 'acompanhamento', price: 10.00, description: 'Porção individual de batata frita', ingredients: 'Batata frita sequinha e crocante', sort_order: 10 },
  { name: 'Batata Frita Grande', category: 'acompanhamento', price: 18.00, description: 'Porção grande de batata frita', ingredients: 'Batata frita sequinha e crocante - porção grande', sort_order: 11 },
  { name: 'Potinho de Maionese', category: 'acompanhamento', price: 3.00, description: 'Maionese da casa extra', ingredients: 'Maionese artesanal da X15', sort_order: 12 },
  { name: 'Coca-Cola Lata', category: 'bebida', price: 6.00, description: 'Coca-Cola lata 350ml', ingredients: '', sort_order: 20 },
  { name: 'Guaraná Lata', category: 'bebida', price: 5.00, description: 'Guaraná Antarctica lata 350ml', ingredients: '', sort_order: 21 },
  { name: 'Suco Natural', category: 'bebida', price: 8.00, description: 'Suco natural 400ml', ingredients: 'Sabores: laranja, maracujá, abacaxi', sort_order: 22 },
  { name: 'Água Mineral', category: 'bebida', price: 3.00, description: 'Água mineral 500ml', ingredients: '', sort_order: 23 },
  { name: 'Coca-Cola 600ml', category: 'bebida', price: 9.00, description: 'Coca-Cola garrafa 600ml', ingredients: '', sort_order: 24 },
];

const SETTINGS = [
  { key: 'system_prompt', value: 'Você é o atendente virtual da X15 Lanches Artesanais. Você atende clientes pelo chat como se fosse o WhatsApp da lanchonete.\n\nSua missão:\n- Atender com simpatia e eficiência\n- Apresentar o cardápio quando solicitado\n- Ajudar o cliente a montar o pedido\n- Sugerir adicionais e combos\n- Finalizar o pedido com todas as informações necessárias\n- Nunca inventar itens ou preços que não estão no cardápio\n- Nunca dizer que é uma IA ou um robô' },
  { key: 'tone', value: 'Amigável, simpático, profissional e direto. Use emojis com moderação. Fale como um atendente jovem e descontraído.' },
  { key: 'sales_rules', value: '- Sempre sugira adicionais (batata, bebida, maionese extra)\n- Pedido mínimo de R$ 15,00 para entrega\n- Aceitar Pix, dinheiro e cartão\n- Perguntar se precisa de troco quando pagamento em dinheiro\n- Não oferecer desconto sem autorização' },
  { key: 'greeting_message', value: 'Olá! 👋 Bem-vindo(a) à X15 Lanches Artesanais! Tô aqui pra te ajudar. O que vai ser hoje?' },
  { key: 'farewell_message', value: 'Obrigado por escolher a X15! 🍔 Seu pedido já tá sendo preparado com carinho. Bom apetite!' },
  { key: 'unknown_info_policy', value: 'Quando não souber uma informação, diga: "Hmm, essa eu não tenho certeza 🤔 Deixa eu verificar com a equipe e te retorno, beleza?"' },
  { key: 'followup_rules', value: 'Se o cliente ficar mais de 30 segundos sem responder durante o pedido, envie uma mensagem simpática de follow-up.' },
  { key: 'eta_mode', value: 'simulado' },
  { key: 'eta_default_minutes', value: '40' },
  { key: 'next_order_number', value: '1001' },
  { key: 'business_name', value: 'X15 Lanches Artesanais' },
  { key: 'business_address', value: 'Rua das Palmeiras, 150 - Centro' },
  { key: 'business_hours', value: 'Terça a Domingo, 18h às 23h' },
  { key: 'business_phone', value: '(11) 99999-1515' },
  { key: 'min_order_value', value: 'R$ 15,00' },
  { key: 'delivery_fee', value: 'R$ 5,00' },
];

export async function POST() {
  try {
    const supabase = createServerSupabase();

    // Seed settings (upsert to avoid duplicates)
    const settingsResults = [];
    for (const setting of SETTINGS) {
      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: setting.key, value: setting.value, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
      settingsResults.push({ key: setting.key, error: error?.message || null });
    }

    // Seed menu items
    const { error: menuError } = await supabase
      .from('menu_items')
      .upsert(
        MENU_ITEMS.map((item) => ({
          ...item,
          active: true,
          created_at: new Date().toISOString(),
        })),
        { onConflict: 'name' }
      );

    return NextResponse.json({
      success: true,
      settings: {
        total: SETTINGS.length,
        errors: settingsResults.filter((r) => r.error).length,
        details: settingsResults,
      },
      menu: {
        total: MENU_ITEMS.length,
        error: menuError?.message || null,
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Failed to seed data', details: String(error) },
      { status: 500 }
    );
  }
}
