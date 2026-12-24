export interface PolicySection {
  heading: string;
  body: string;
}

export interface PolicyContent {
  title: string;
  description: string;
  intro: string;
  sections: PolicySection[];
}

export const POLICIES = {
  trocas: {
    title: "Trocas e devoluções",
    description: "Como funcionam trocas, devoluções e arrependimento de compra na loja fictícia Mota.",
    intro: "Deu ruim com teu refri? A gente resolve sem te deixar no calor.",
    sections: [
      { heading: "Arrependimento da compra", body: "Nesta loja fictícia, o prazo demonstrativo é de 7 dias corridos após o recebimento, conforme a regra brasileira para compras online. O produto deve estar sem sinais de uso e, sempre que possível, na embalagem original." },
      { heading: "Produto danificado", body: "Se a garrafa chegar quebrada ou a latinha estourada, registre uma mensagem com fotos e o número do pedido em até 7 dias. A reposição ou a devolução do valor seria analisada pela equipe de atendimento." },
      { heading: "Como pedir", body: "Fale pelo WhatsApp ou pelo e-mail oi@motarefri.com.br, informando pedido, produto e motivo. Como a Mota é um projeto de portfólio, esses canais e solicitações são apenas demonstrativos." },
    ],
  },
  entrega: {
    title: "Entrega e frete",
    description: "Prazos, frete grátis e acompanhamento de entrega da loja fictícia Mota.",
    intro: "Do nosso rolê pra tua geladeira, com tudo bem embalado.",
    sections: [
      { heading: "Prazo e valor", body: "O cálculo por CEP na página do produto usa prazos e valores fictícios de 2 a 7 dias úteis. Nenhuma transportadora real é acionada neste projeto de portfólio." },
      { heading: "Frete grátis", body: "Pedidos fictícios a partir de R$ 99,90 recebem frete grátis na demonstração. A barra da geladeira mostra quanto falta para atingir esse valor." },
      { heading: "Acompanhamento", body: "A página A caminho! apresenta um rastreio demonstrativo a partir do código digitado. Ele não consulta pedidos nem transportadoras reais." },
    ],
  },
  privacidade: {
    title: "Privacidade",
    description: "Política fictícia de privacidade e tratamento de dados da Mota.",
    intro: "Teus dados não viram assunto de rodinha.",
    sections: [
      { heading: "Dados da navegação", body: "O carrinho e a inscrição demonstrativa na newsletter são mantidos apenas no navegador. As preferências do mascote ficam durante a sessão. Nenhum e-mail é enviado e este projeto não possui cadastro de clientes." },
      { heading: "Informações de compra", body: "Ao avançar para o checkout do Shopify, o tratamento dos dados segue as políticas da plataforma. Não informe dados reais: todos os produtos, preços e pedidos desta loja são fictícios." },
      { heading: "Contato", body: "Dúvidas sobre esta demonstração podem ser enviadas para oi@motarefri.com.br. O endereço faz parte do conteúdo fictício da marca." },
    ],
  },
  termos: {
    title: "Termos de uso",
    description: "Condições de uso da experiência fictícia de e-commerce Mota.",
    intro: "Regra básica por aqui: bom humor e transparência.",
    sections: [
      { heading: "Projeto de portfólio", body: "Mota é uma marca e uma loja fictícias criadas para demonstração de design e desenvolvimento de e-commerce. Produtos, fotos, textos, avaliações, contatos e identificação empresarial não representam um negócio real." },
      { heading: "Preços e pedidos", body: "Preços, cupons, frete, disponibilidade e rastreio servem apenas para demonstrar a experiência. Não há venda, cobrança ou entrega real associada a esta apresentação." },
      { heading: "Uso da experiência", body: "Navegue, teste filtros, monte a geladeira e explore o checkout demonstrativo. Evite inserir informações pessoais ou dados reais de pagamento." },
    ],
  },
} satisfies Record<string, PolicyContent>;

export type PolicyKey = keyof typeof POLICIES;
