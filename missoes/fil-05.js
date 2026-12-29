/* Missão · Filosofia 05 · Ética e política na modernidade (Maquiavel, contratualistas)
   Roteiro baseado na apostila de referência, com texto próprio. Questões estilo ENEM (100% texto ou tabela). */
window.MISSOES = window.MISSOES || {};
window.MISSOES['fil-05'] = {
  id: 'fil-05',
  materia: 'fil',
  titulo: 'Ética e política na modernidade (Maquiavel, contratualistas)',
  gancho: 'Como a política moderna rompeu com a teologia medieval, inventou o contrato social e aprendeu a dividir o poder para proteger a liberdade.',
  minutos: 35,

  abertura: {
    incidencia: '6,3% das questões de Filosofia no ENEM (Nota 5/10 · Núcleo), além de dialogar diretamente com História, Sociologia e repertório de Redação.',
    porque: 'A filosofia política moderna responde a uma pergunta decisiva: de onde vem a legitimidade do Estado quando já não basta dizer que o rei governa por vontade divina? O ENEM cobra a ruptura realista de Maquiavel, o contraste entre os três grandes contratualistas (Hobbes, Locke e Rousseau) e o mecanismo de equilíbrio institucional proposto por Montesquieu.',
    estudar: [
      'Nicolau Maquiavel: realismo político, ruptura com a moral cristã, virtù e fortuna',
      'Thomas Hobbes: estado de natureza belicoso, Leviatã e defesa do absolutismo',
      'John Locke: direitos naturais (vida, liberdade, propriedade), liberalismo e direito de resistência',
      'Jean-Jacques Rousseau: crítica à propriedade privada, vontade geral e soberania popular',
      'Montesquieu: separação dos três poderes e sistema de freios e contrapesos'
    ],
    formulas: [
      ['Maquiavel', 'autonomia da política (realismo): virtù (habilidade do governante) domina a fortuna (acaso)'],
      ['Hobbes', 'estado de guerra -> pacto de submissão -> Estado absolutista (Leviatã) garante paz e vida'],
      ['Locke', 'direitos naturais (vida, liberdade, propriedade) -> Estado limitado -> direito de resistência'],
      ['Rousseau', 'propriedade cria desigualdade -> contrato social pela vontade geral -> soberania popular'],
      ['Montesquieu', 'Executivo, Legislativo e Judiciário independentes: "o poder freia o poder"']
    ],
    napratica: 'Em questões sobre contratualismo, faça duas perguntas ao texto: (1) como é o ser humano antes do Estado? (2) quem fica com a soberania depois do pacto? Essas duas respostas identificam Hobbes, Locke ou Rousseau na hora.'
  },

  teoria: [
    {
      titulo: 'Maquiavel e a fundação do realismo político',
      html: '<p>Até o Renascimento, manuais políticos ("espelhos de príncipes") descreviam o governante ideal segundo virtudes cristãs: piedoso, generoso e fiel à palavra. Em <i>O Príncipe</i> (1513), <b>Nicolau Maquiavel</b> rompe com essa tradição ao fundar o <b>realismo político</b>: em vez de imaginar repúblicas perfeitas que nunca existiram, cabe analisar a <b>"verdade efetiva das coisas"</b> — como os seres humanos realmente agem na disputa pelo poder.</p>' +
        '<p>Maquiavel estabelece a <b>autonomia da política</b> em relação à moral cristã privada. O objetivo supremo do governante não é salvar a própria alma, mas conquistar e <b>manter o Estado</b> estável e seguro. Se a situação exigir, o príncipe precisa "saber não ser bom": usar astúcia (raposa) e força (leão), preferindo ser temido a amado caso não possa ser ambos — evitando, porém, ser odiado, o que destrói sua base de apoio.</p>' +
        '<div class="exemplo"><b>Virtù e Fortuna.</b> Maquiavel compara a <b>fortuna</b> (o acaso, as circunstâncias imprevisíveis da história) a um rio violento que inunda campos. A <b>virtù</b> não é bondade moral, mas a capacidade prática do governante de prever crises, construir diques nos tempos calmos e adaptar-se às mudanças. Metade das ações depende da fortuna; a outra metade pode ser controlada pela virtù.</div>',
      guarde: 'Maquiavel não defende crueldade gratuita nem escreveu literalmente "os fins justificam os meios". Ele separa a lógica da política (estabilidade do Estado) da moral privada cristã.'
    },
    {
      titulo: 'Os contratualistas: Hobbes, Locke e Rousseau',
      html: '<p>Entre os séculos XVII e XVIII, os filósofos <b>contratualistas</b> explicam a origem e a legitimidade do Estado por meio de um exercício lógico em três etapas: o <b>estado de natureza</b> (vida sem governo), o <b>contrato social</b> (pacto racional entre indivíduos) e a <b>sociedade civil/Estado</b>. Apesar do mesmo esquema, eles chegam a projetos políticos opostos:</p>' +
        '<table class="tab"><tr><th>Dimensão</th><th>Thomas Hobbes (<i>Leviatã</i>)</th><th>John Locke (<i>Segundo Tratado</i>)</th><th>Jean-Jacques Rousseau (<i>Contrato Social</i>)</th></tr>' +
        '<tr><td><b>Estado de natureza</b></td><td>Guerra de todos contra todos ("o homem é o lobo do homem"); medo constante da morte violenta</td><td>Relativamente pacífico e regido pela lei natural, mas instável por faltar um juiz imparcial</td><td>Ser humano naturalmente bom e livre ("bom selvagem"); a <b>propriedade privada</b> introduz desigualdade e conflito</td></tr>' +
        '<tr><td><b>Direitos anteriores ao Estado</b></td><td>Liberdade ilimitada de autodefesa (que gera insegurança)</td><td><b>Direitos naturais</b> inalienáveis: vida, liberdade e <b>propriedade</b></td><td>Liberdade natural e igualdade original</td></tr>' +
        '<tr><td><b>Contrato social</b></td><td>Pacto de <b>submissão</b>: indivíduos cedem sua liberdade a um soberano absoluto em troca de segurança</td><td>Pacto de <b>consentimento</b>: cidadãos delegam poder limitado ao Estado para proteger seus direitos naturais</td><td>Pacto de <b>associação</b>: cada um submete-se à <b>vontade geral</b> (bem comum) e obedece às leis que ajudou a criar</td></tr>' +
        '<tr><td><b>Modelo político</b></td><td><b>Absolutismo</b> (poder indivisível e incontestável)</td><td><b>Liberalismo político</b> (Estado limitado + <b>direito de resistência</b> contra tirania)</td><td><b>Soberania popular</b> inalienável e democracia direta</td></tr></table>' +
        '<p>Repare no papel da <b>propriedade privada</b>: para <b>Locke</b>, ela é um direito natural anterior ao Estado (fundado no trabalho) que o governo deve proteger; para <b>Rousseau</b> (<i>Discurso sobre a origem da desigualdade</i>), cercar a terra e dizer "isto é meu" foi o ato fundador da desigualdade civil e da corrupção social.</p>',
      guarde: 'Hobbes troca liberdade por segurança (absolutismo); Locke limita o Estado para proteger vida, liberdade e propriedade (liberalismo); Rousseau entrega a soberania ao povo pela vontade geral.'
    },
    {
      titulo: 'Montesquieu e a separação dos três poderes',
      html: '<p>No século XVIII, em <i>O Espírito das Leis</i> (1748), o pensador iluminista <b>Montesquieu</b> atacou o absolutismo a partir de uma constatação realista sobre a natureza humana: <i>"todo homem que tem poder é tentado a abusar dele"</i>. Para impedir o despotismo, não basta confiar na bondade pessoal dos governantes — é preciso desenhar instituições em que <b>"o poder freia o poder"</b>.</p>' +
        '<p>Sua solução é a <b>tripartição (separação) dos poderes</b>, combinada com um sistema de <b>freios e contrapesos</b> (controle recíproco):</p>' +
        '<ul><li><b>Poder Legislativo:</b> elabora, altera e revoga as leis.</li><li><b>Poder Executivo:</b> administra o Estado e faz executar as leis.</li><li><b>Poder Judiciário:</b> julga conflitos e aplica as leis com imparcialidade.</li></ul>' +
        '<div class="exemplo"><b>Por que concentrar poderes destrói a liberdade?</b> Se o mesmo governante cria a lei e a executa, pode elaborar leis tirânicas para aplicá-las a seu favor. Se o juiz também for o legislador, o cidadão fica à mercê da arbitrariedade. Por isso, a separação de Montesquieu tornou-se pilar das constituições modernas (como a Constituição dos EUA de 1787 e a Constituição brasileira de 1988).</div>',
      guarde: 'Em Montesquieu, liberdade política não significa fazer tudo o que se quer, mas viver sob leis em um Estado no qual nenhum poder consegue dominar os outros.'
    }
  ],

  dica: {
    itens: [
      ['Cheque a palavra-chave de cada autor', 'Virtù/fortuna/verdade efetiva = Maquiavel; lobo do homem/Leviatã/medo = Hobbes; propriedade/juiz imparcial/resistência = Locke; vontade geral/desigualdade = Rousseau; poder freia poder = Montesquieu.'],
      ['Não confunda "vontade geral" com "vontade de todos"', 'Em Rousseau, a vontade de todos é a soma de interesses egoístas particulares; a vontade geral visa exclusivamente ao interesse comum da coletividade.'],
      ['O direito de resistência é assinatura de Locke', 'Se o texto diz que o povo pode depor um governante que viola direitos ou o pacto, é Locke — nunca Hobbes (que proíbe rebelião contra o soberano).'],
      ['Virtù em Maquiavel não é virtude cristã', 'Na prova, alternativa que associa Maquiavel à bondade evangélica ou à teologia medieval cai na hora. Virtù é competência política estratégica.']
    ],
    mnemonico: 'HO-AB · LO-LI · ROU-PO · MON-3 (Hobbes absolutismo · Locke liberalismo · Rousseau povo · Montesquieu 3 poderes).',
    mnemonicoNota: 'Quatro pares curtos que impedem qualquer troca entre os clássicos da política moderna.'
  },

  resolvidos: [
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Muitos imaginaram repúblicas e principados que jamais foram vistos nem conhecidos como reais. Há tamanha distância entre como se vive e como se deveria viver que aquele que abandona o que se faz por aquilo que se deveria fazer aprende antes a própria ruína do que a sua preservação. Portanto, é necessário a um príncipe que deseje manter-se no poder aprender a poder não ser bom e usar ou não esse conhecimento conforme a necessidade.</p><p class="q-fonte">MAQUIAVEL, N. O Príncipe. São Paulo: Martins Fontes, 2004 (adaptado).</p><p>O trecho evidencia uma inflexão decisiva no pensamento político moderno ao propor que a ação do governante deve pautar-se pela</p>',
        alternativas: {
          A: 'fidelidade absoluta aos preceitos da moral cristã em qualquer circunstância.',
          B: 'avaliação pragmática da realidade voltada à preservação da estabilidade política.',
          C: 'construção de modelos utópicos inspirados na harmonia do Mundo das Ideias.',
          D: 'subordinação das decisões estatais ao poder espiritual das autoridades clericais.',
          E: 'renúncia completa ao uso da força na condução dos assuntos públicos.'
        },
        correta: 'B'
      },
      passos: [
        'Identifique a oposição central do texto: "como se vive" (realidade efetiva) versus "como se deveria viver" (idealização moral).',
        'Maquiavel afirma que o governante precisa adequar sua conduta à necessidade prática ("aprender a poder não ser bom") para <b>manter o poder e o Estado</b> — marca do realismo político.',
        'Elimine: A e D representam a tradição medieval rompida por Maquiavel; C remete à utopia platônica ("repúblicas imaginadas" criticadas no início); E contradiz o realismo maquiaveliano.'
      ],
      atalho: 'Maquiavel separa o "ser" do "dever ser": política se mede pela eficácia na manutenção do Estado, não por regras morais ideais.'
    },
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Durante o tempo em que os homens vivem sem um poder comum capaz de os manter a todos em respeito, eles se encontram naquela condição a que se chama guerra; e uma guerra que é de todos os homens contra todos os homens. Nessa condição não há lugar para a indústria, nem cultivo da terra, nem artes, nem sociedade; e, o que é pior de tudo, existe um contínuo temor e perigo de morte violenta.</p><p class="q-fonte">HOBBES, T. Leviatã. São Paulo: Nova Cultural, 1999 (adaptado).</p><p>No argumento contratualista de Thomas Hobbes, a descrição do estado de natureza apresentada no texto serve para justificar a</p>',
        alternativas: {
          A: 'permanência dos indivíduos em comunidades livres sem autoridade estatal.',
          B: 'divisão do poder político em três esferas independentes para conter abusos.',
          C: 'rebelião armada dos súditos sempre que o governante cobrar impostos.',
          D: 'instituição de um poder soberano forte capaz de assegurar a paz e a segurança.',
          E: 'abolição imediata da propriedade privada como fonte única da violência.'
        },
        correta: 'D'
      },
      passos: [
        'Observe o diagnóstico de Hobbes: sem um "poder comum" que imponha respeito, imperam a guerra de todos contra todos e o medo da morte violenta.',
        'Para sair desse caos, os indivíduos celebram um contrato de submissão, criando o Estado soberano absoluto (o <b>Leviatã</b>), cuja razão de existir é garantir paz e preservação da vida.',
        'Elimine: A é anarquismo; B pertence a Montesquieu; C remete ao direito de resistência de Locke; E pertence à crítica de Rousseau à desigualdade.'
      ],
      atalho: 'Guerra de todos contra todos + medo da morte = Hobbes justificando um soberano forte para garantir ordem.'
    },
    {
      "questao": {
        "ano": "ENEM 2019",
        "enunciado": "<p><b>TEXTO I</b><br>Duas coisas enchem o ânimo de admiração e veneração sempre crescentes: o céu estrelado sobre mim e a lei moral em mim.</p><p class=\"q-fonte\">KANT, I. Crítica da razão prática. Lisboa: Edições 70, s/d (adaptado).</p><p><b>TEXTO II</b><br>Duas coisas admiro: a dura lei cobrindo-me e o estrelado céu dentro de mim.</p><p class=\"q-fonte\">FONTELA, O. Kant (relido). In: Poesia completa. São Paulo: Hedra, 2015.</p><p>A releitura realizada pela poeta inverte as seguintes ideias centrais do pensamento kantiano:</p>",
        "alternativas": {
          "A": "Possibilidade da liberdade e obrigação da ação.",
          "B": "Aprioridade do juízo e importância da natureza.",
          "C": "Necessidade da boa vontade e crítica da metafísica.",
          "D": "Prescindibilidade do empírico e autoridade da razão.",
          "E": "Interioridade da norma e fenomenalidade do mundo."
        },
        "correta": "E"
      },
      "passos": [
        "Compare a posição de cada elemento: em Kant, o céu (mundo externo/fenômeno) está <i>sobre</i> mim e a lei moral está <i>em</i> mim (autonomia).",
        "No poema de Orides Fontela, ocorre a inversão exata: a \"dura lei\" passa a cobrir de fora, e o \"estrelado céu\" vai para dentro.",
        "Essas duas ideias invertidas são, respectivamente, a <b>interioridade da norma</b> e a <b>fenomenalidade do mundo</b> (E)."
      ],
      "atalho": "Em Kant, a lei moral vem de dentro (autonomia racional) e o mundo natural é fenômeno externo. Trocar os dois de lugar entrega a alternativa E."
    },
    {
      "questao": {
        "ano": "ENEM 2019",
        "enunciado": "<p>Para Maquiavel, quando um homem decide dizer a verdade pondo em risco a própria integridade física, tal resolução diz respeito apenas a sua pessoa. Mas se esse mesmo homem é um chefe de Estado, os critérios pessoais não são mais adequados para decidir sobre ações cujas consequências se tornam tão amplas, já que o prejuízo não será apenas individual, mas coletivo. Nesse caso, conforme as circunstâncias e os fins a serem atingidos, pode-se decidir que o melhor para o bem comum seja mentir.</p><p class=\"q-fonte\">ARANHA, M. L. Maquiavel: a lógica da força. São Paulo: Moderna, 2006 (adaptado).</p><p>O texto aponta uma inovação na teoria política na época moderna expressa na distinção entre</p>",
        "alternativas": {
          "A": "idealidade e efetividade da moral.",
          "B": "nulidade e preservabilidade da liberdade.",
          "C": "ilegalidade e legitimidade do governante.",
          "D": "verificabilidade e possibilidade da verdade.",
          "E": "objetividade e subjetividade do conhecimento."
        },
        "correta": "A"
      },
      "passos": [
        "O texto compara o critério moral do indivíduo privado (agir segundo um princípio ideal pessoal) com o do chefe de Estado (avaliar as consequências práticas para a coletividade).",
        "Trata-se de uma distinção moral, não jurídica (descartando C), nem epistemológica (descartando D e E).",
        "A inovação moderna de Maquiavel é separar a <b>idealidade</b> e a <b>efetividade</b> da moral (A)."
      ],
      "atalho": "Em Maquiavel, a política ganha ética própria medida pelo resultado efetivo para a manutenção do bem comum/Estado."
    }
  ],

  pegadinhas: [
    ['Reduzir Maquiavel a "defensor da maldade sem sentido"', 'Para Maquiavel, a crueldade gratuita gera ódio e derruba o governante. O uso da força só se justifica quando necessário para manter a ordem e a integridade do Estado.'],
    ['Confundir o estado de natureza de Locke com o de Hobbes', 'Em Hobbes, o estado de natureza é guerra constante; em Locke, já existe razão, lei natural e propriedade, mas falta um juiz imparcial para evitar vinganças privadas.'],
    ['Achar que Rousseau queria voltar a viver na floresta', 'Rousseau sabia que não há retorno ao estado de natureza. Sua solução política é o contrato social baseado na vontade geral, transformando liberdade natural em liberdade civil.'],
    ['Atribuir a separação dos três poderes a Rousseau ou Hobbes', 'Hobbes defende poder indivisível (absolutismo) e Rousseau defende soberania popular indivisível; quem formula a separação clássica em Legislativo, Executivo e Judiciário é Montesquieu.']
  ],

  checagem: [
    'Sei explicar a relação entre virtù e fortuna na teoria política de Maquiavel?',
    'Consigo comparar o estado de natureza em Hobbes, Locke e Rousseau sem misturá-los?',
    'Sei dizer por que Locke defende a propriedade privada enquanto Rousseau a aponta como origem da desigualdade?',
    'Consigo explicar a frase "o poder freia o poder" de Montesquieu com os três poderes?'
  ],

  praticar: [
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Comparo a fortuna a um desses rios impetuosos que, quando se enfurecem, alagam as planícies, derrubam árvores e edifícios e arrastam terra de um lugar para outro. Contudo, embora sejam assim, isso não impede que os homens, em tempos de calmaria, tomem providências construindo diques e barragens, de modo que, ao crescerem novamente, as águas sejam contidas ou desviadas.</p><p class="q-fonte">MAQUIAVEL, N. O Príncipe. Cap. XXV (adaptado).</p><p>Na metáfora empregada por Maquiavel, a construção de diques e barragens representa o exercício da</p>',
      alternativas: {
        A: 'resignação passiva diante dos desígnios imutáveis da providência divina.',
        B: 'obediência estrita às tradições hereditárias das monarquias feudais.',
        C: 'recusa do governante em intervir nos conflitos internos da sociedade.',
        D: 'busca de consenso unânime como condição prévia de toda lei estatal.',
        E: 'habilidade política de antecipar crises e adaptar-se às circunstâncias.'
      },
      correta: 'E',
      comentario: 'Os diques construídos em tempos calmos simbolizam a virtù: a capacidade ativa, estratégica e previdente do governante de preparar-se e dominar os impactos da fortuna (acaso). A, B e C descrevem justamente a passividade fatalista que Maquiavel combate; D refere-se a teorias consensuais posteriores.'
    },
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>É uma experiência eterna que todo homem que tem poder é levado a abusar dele; vai até onde encontra limites. Para que não se possa abusar do poder, é preciso que, pela disposição das coisas, o poder freie o poder. Quando na mesma pessoa ou no mesmo corpo de magistratura o poder legislativo está reunido ao poder executivo, não existe liberdade.</p><p class="q-fonte">MONTESQUIEU. Do Espírito das Leis. São Paulo: Martins Fontes, 2000 (adaptado).</p><p>O arranjo institucional defendido por Montesquieu para assegurar a liberdade política dos cidadãos baseia-se na</p>',
      alternativas: {
        A: 'repartição das funções estatais em poderes autônomos que se controlam mutuamente.',
        B: 'concentração das atribuições jurídicas e administrativas nas mãos do monarca.',
        C: 'extinção das leis escritas para evitar restrições à vontade individual.',
        D: 'substituição dos tribunais civis por assembleias militares permanentes.',
        E: 'confiança exclusiva na formação moral pessoal dos futuros governantes.'
      },
      correta: 'A',
      comentario: 'Montesquieu propõe a tripartição dos poderes (Legislativo, Executivo e Judiciário) com controle recíproco (freios e contrapesos), para que "o poder freie o poder" e impeça o despotismo. B descreve o absolutismo combatido por ele; C contradiz sua defesa do império da lei; D é autoritarismo militar; E contraria seu ponto de partida de que todo detentor de poder tende a abusar dele.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>O grande e principal objetivo dos homens ao se unirem em comunidades políticas e se colocarem sob um governo é a preservação de sua propriedade — entendida como vida, liberdade e bens. Sempre que os legisladores tentam arrebatar e destruir a propriedade do povo, ou reduzi-lo à escravidão sob poder arbitrário, colocam-se em estado de guerra contra o povo, que fica então dispensado de qualquer obediência ulterior.</p><p class="q-fonte">LOCKE, J. Segundo tratado sobre o governo. São Paulo: Nova Cultural, 1994 (adaptado).</p><p>A concepção política expressa por John Locke fundamenta o liberalismo moderno ao afirmar que a legitimidade do Estado depende do(a)</p>',
      alternativas: {
        A: 'direito divino hereditário que torna a autoridade do governante irrevogável.',
        B: 'renúncia total dos cidadãos às liberdades individuais em favor da segurança.',
        C: 'respeito aos direitos naturais dos governados, admitindo-se a resistência à tirania.',
        D: 'eliminação da propriedade privada para restaurar a igualdade econômica original.',
        E: 'fusão entre o comando religioso e o poder legislativo para evitar conflitos civis.'
      },
      correta: 'C',
      comentario: 'Para Locke, o Estado existe por consentimento para proteger os direitos naturais (vida, liberdade e propriedade). Quando o governante viola esse pacto e age de forma arbitrária, rompe a confiança e legitima o direito de resistência do povo. A é absolutismo teocrático; B é Hobbes; D é Rousseau; E contraria a defesa lockeana da tolerância e separação entre Estado e Igreja.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p><b>Texto I</b><br>O primeiro que, tendo cercado um terreno, atreveu-se a dizer "isto é meu" e encontrou pessoas simples o bastante para acreditar nele foi o verdadeiro fundador da sociedade civil. Quantos crimes, guerras e misérias teria poupado ao gênero humano aquele que tivesse arrancado as estacas.</p><p class="q-fonte">ROUSSEAU, J.-J. Discurso sobre a origem e os fundamentos da desigualdade entre os homens (adaptado).</p><p><b>Texto II</b><br>Encontrar uma forma de associação que defenda e proteja a pessoa e os bens de cada associado com toda a força comum, e pela qual cada um, unindo-se a todos, só obedeça contudo a si mesmo e permaneça tão livre quanto antes: tal é o problema fundamental cuja solução o contrato social oferece.</p><p class="q-fonte">ROUSSEAU, J.-J. Do contrato social (adaptado).</p><p>Lidos em conjunto, os dois textos de Jean-Jacques Rousseau demonstram que, para superar os efeitos da desigualdade social, a comunidade política deve estruturar-se mediante a</p>',
      alternativas: {
        A: 'entrega definitiva da soberania a um monarca esclarecido acima das leis.',
        B: 'construção coletiva de leis legitimadas pela soberania popular e pela vontade geral.',
        C: 'restauração literal do isolamento primitivo sem instituições ou normas comuns.',
        D: 'proteção irrestrita dos privilégios patrimoniais das elites proprietárias.',
        E: 'submissão da maioria dos cidadãos às decisões técnicas de um corpo aristocrático.'
      },
      correta: 'B',
      comentario: 'No Texto I, Rousseau diagnostica que a propriedade privada fundou a desigualdade civil; no Texto II, propõe o contrato social legítimo baseado na vontade geral, no qual o povo é soberano e obedece às leis que ele próprio institui ("obedecer a si mesmo"). A e E negam a soberania popular; C é falso porque Rousseau não propõe voltar às florestas; D consagra justamente a desigualdade criticada.'
    },
    {
      ano: 'ENEM · 780+',
      enunciado: '<p>Analise o quadro comparativo de três modelos clássicos do contratualismo moderno:</p><table class="q-tab"><tr><th>Modelo</th><th>Condição pré-estatal</th><th>Natureza do pacto</th><th>Limite ao governante</th></tr><tr><td><b>I</b></td><td>Insegurança permanente e conflito generalizado</td><td>Transferência plena da força a um soberano único</td><td>Nenhum direito de rebelião, salvo ameaça direta à própria vida</td></tr><tr><td><b>II</b></td><td>Existência de direitos naturais, mas ausência de juiz neutro</td><td>Delegação condicional de poder por consentimento</td><td>Dever de preservar direitos; ruptura autoriza deposição</td></tr><tr><td><b>III</b></td><td>Liberdade natural corrompida pela apropriação desigual</td><td>Associação igualitária sob a vontade geral</td><td>Governantes são meros comissários subordinados ao povo soberano</td></tr></table><p>A correspondência correta entre os modelos descritos no quadro e as matrizes políticas defendidas por seus respectivos autores é:</p>',
      alternativas: {
        A: 'I — Locke (liberalismo); II — Rousseau (democracia direta); III — Hobbes (absolutismo).',
        B: 'I — Hobbes (liberalismo); II — Montesquieu (absolutismo); III — Maquiavel (soberania popular).',
        C: 'I — Rousseau (soberania popular); II — Hobbes (absolutismo); III — Locke (liberalismo).',
        D: 'I — Hobbes (absolutismo); II — Locke (liberalismo); III — Rousseau (soberania popular).',
        E: 'I — Maquiavel (realismo); II — Hobbes (liberalismo); III — Rousseau (absolutismo).'
      },
      correta: 'D',
      comentario: 'O Modelo I descreve Hobbes: estado de conflito generalizado (guerra de todos contra todos) superado pela transferência plena de poder ao soberano absoluto (absolutismo). O Modelo II descreve Locke: direitos naturais sem juiz neutro, pacto condicional por consentimento e direito de deposição (liberalismo político). O Modelo III descreve Rousseau: corrupção pela propriedade desigual, pacto pela vontade geral e soberania inalienável do povo (soberania popular).'
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p>Adam Smith via o açougueiro e o padeiro não só como indivíduos buscando seus interesses financeiros, mas como pessoas moralmente motivadas dentro de uma sociedade. A base da moral era a empatia e o julgamento, instaurando uma distinção entre o que queremos fazer e o que sentimos que devemos fazer.</p><p class=\"q-fonte\">COLLIER, P. O futuro do capitalismo. Porto Alegre: LP&M, 2019.</p><p>O texto defende uma motivação capitalista para o campo dos negócios, na qual o lucro se mostra associado à</p>",
      "alternativas": {
        "A": "consolidação do poder político.",
        "B": "procura de satisfação subjetiva.",
        "C": "estruturação do monopólio comercial.",
        "D": "percepção de responsabilidade ética.",
        "E": "conquista do reconhecimento público."
      },
      "correta": "D",
      "comentario": "O texto destaca que, segundo Adam Smith, o açougueiro e o padeiro agem também por empatia e pelo senso de dever (distinção entre querer e dever), associando a atividade econômica à percepção de responsabilidade ética (D)."
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p>A missão dos governantes consiste em promover a felicidade da sociedade, punindo e recompensando. A parte da missão de governo que consiste em punir constitui mais particularmente o objeto da lei penal. A obrigatoriedade ou necessidade de punir uma ação é proporcional à medida que tal ação tende a perturbar a felicidade e à medida que a tendência do referido ato é perniciosa. A felicidade consiste naquilo que já vimos, ou seja, em desfrutar prazeres e em estar isento de dores.</p><p class=\"q-fonte\">BENTHAM, J. Uma introdução aos princípios da moral e da legislação. São Paulo: Abril Cultural, 1974 (adaptado).</p><p>Qual perspectiva de justiça emerge da relação, estabelecida no texto, entre punição e felicidade?</p>",
      "alternativas": {
        "A": "Aplicação de meios para atingir um fim.",
        "B": "Imposição de regras para estabelecer um dever.",
        "C": "Sobreposição de princípios para fundamentar um direito.",
        "D": "Criação de parâmetros para reconhecer uma prescrição.",
        "E": "Elaboração de convenções para referendar um costume."
      },
      "correta": "A",
      "comentario": "No utilitarismo consequencialista de Jeremy Bentham, a punição não é um fim em si mesma, mas um instrumento (meio) calculado para reduzir dores e maximizar a felicidade coletiva (fim)."
    },
    {
      "ano": "ENEM 2022",
      "enunciado": "<p>O princípio básico do Estado de direito é o da eliminação do arbítrio no exercício dos poderes públicos, com a consequente garantia de direitos dos indivíduos perante esses poderes. Estado de direito significa que nenhum indivíduo, presidente ou cidadão comum está acima da lei. Os governos democráticos exercem a autoridade por meio da lei e estão eles próprios sujeitos aos constrangimentos impostos pela lei.</p><p class=\"q-fonte\">CANOTILHO, J. J. G. Estado de direito. Lisboa: Gradiva, 1999 (adaptado).</p><p>Nas sociedades contemporâneas, consiste em violação do princípio básico enunciado no texto:</p>",
      "alternativas": {
        "A": "Supressão de eleições de representantes políticos.",
        "B": "Intervenção em áreas de vulnerabilidade pela Igreja.",
        "C": "Disseminação de projetos sociais em universidades.",
        "D": "Ampliação dos processos de concentração de renda.",
        "E": "Regulamentação das relações de trabalho pelo Legislativo."
      },
      "correta": "A",
      "comentario": "Suprimir eleições ataca a base da legitimidade democrática e permite o exercício arbitrário do poder fora dos limites da lei, violando diretamente o princípio do Estado de direito descrito por Canotilho."
    },
    {
      "ano": "ENEM 2023",
      "enunciado": "<p>Havia já muito tempo que a Europa desfrutava os benefícios da vacina e arrancava à morte milhares de inocentes, condenados a serem vítimas do terrível flagelo das bexigas, e o governo de Portugal nunca se lembrara de transmitir ao Brasil a mais útil das descobertas humanas, quando aliás nenhum país mais do que ele carecia deste salutar invento ou se atendesse às vantagens da população ou ao perdimento de imensas somas na mortandade contínua de escravos, que este flagelo devorava. O certo é que mais ocupado de seu ouro que de seus habitantes, Portugal, como em outros muitos casos, esperou que o Brasil por seu próprio impulso remediasse a este mal.</p><p class=\"q-fonte\">PEREIRA, J. C. 12 jan. 1828 apud LOPES, M. B.; POLITO, R. Para uma história da vacina no Brasil: um manuscrito inédito de Norberto e Macedo. História, Ciências, Saúde — Manguinhos, n. 2, abr.-jun. 2007 (adaptado).</p><p>Escrito em 1828, o texto expressa a seguinte ideia de origem iluminista:</p>",
      "alternativas": {
        "A": "As leis observáveis regem o mundo material.",
        "B": "O monarca racional promove a sociedade justa.",
        "C": "O direito natural justifica a liberdade dos homens.",
        "D": "A produção da terra garante a riqueza das nações.",
        "E": "A responsabilidade dos governantes assegura a saúde dos povos."
      },
      "correta": "E",
      "comentario": "Ao criticar Portugal por estar \"mais ocupado de seu ouro que de seus habitantes\" e omitir a vacina contra a varíola, o autor mobiliza a ideia iluminista de que cabe ao Estado/governante zelar pelo bem-estar e saúde da população (E)."
    }
  ]
};
