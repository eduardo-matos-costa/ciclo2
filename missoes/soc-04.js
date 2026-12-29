/* Missão · Sociologia 04 · Mundo do trabalho
   Roteiro baseado na apostila de referência, com texto próprio. Questões estilo ENEM (100% texto, tabela ou gráfico por dados). */
window.MISSOES = window.MISSOES || {};
window.MISSOES['soc-04'] = {
  id: 'soc-04',
  materia: 'soc',
  titulo: 'Mundo do trabalho',
  gancho: 'Da esteira rolante ao algoritmo do aplicativo: como a organização do trabalho redefine direitos, tempo e desigualdade.',
  minutos: 35,

  abertura: {
    incidencia: '6,7% das questões de Sociologia no ENEM (Nota 6/10 · Núcleo)',
    porque: 'Trabalho no ENEM é tema-ponte com Geografia, História e Redação. A prova raramente pede decoreba de datas industriais: ela compara modelos de organização produtiva (Taylorismo, Fordismo e Toyotismo), analisa o impacto da flexibilização e dos aplicativos sobre direitos trabalhistas e cobra a desigualdade de gênero e raça na informalidade e no trabalho de cuidado.',
    estudar: [
      'Divisão social, técnica, sexual e racial do trabalho (Durkheim, Marx e sociologia contemporânea)',
      'Comparação direta entre Taylorismo, Fordismo e Toyotismo',
      'Reestruturação produtiva: flexibilização, terceirização e desemprego estrutural',
      'Uberização, plataformização, trabalho digital e gerenciamento algorítmico',
      'Economia informal e trabalho de cuidado (trabalho reprodutivo invisibilizado)'
    ],
    formulas: [
      ['Taylorismo', 'Administração científica: cronometragem e separação entre concepção e execução'],
      ['Fordismo', 'Esteira rolante, produção e consumo em massa, grandes estoques (just in case)'],
      ['Toyotismo', 'Produção enxuta sob demanda (just in time), kanban, polivalência e terceirização'],
      ['Uberização', 'Trabalho por aplicativo: gestão algorítmica + transferência de riscos ao trabalhador'],
      ['Trabalho de cuidado', 'Trabalho reprodutivo (doméstico/cuidado), majoritariamente feminino e invisibilizado']
    ],
    napratica: 'Em qualquer questão sobre indústria ou trabalho digital, pergunte primeiro quem controla o ritmo e quem assume o risco: na esteira fordista, o ritmo é mecânico; no aplicativo, é algorítmico, e o risco recai sobre o trabalhador.'
  },

  teoria: [
    {
      titulo: 'Divisão social do trabalho: integração, alienação e desigualdade',
      html: '<p>Para a Sociologia, o trabalho não é apenas meio de ganhar salário: ele transforma a natureza, organiza o tempo coletivo e constrói identidades sociais. A forma como as tarefas são repartidas — a <b>divisão do trabalho</b> — recebeu leituras clássicas distintas:</p>' +
        '<ul><li><b>Émile Durkheim:</b> vê a divisão social do trabalho como fator de coesão. Ao especializar funções, ela cria interdependência e sustenta a <b>solidariedade orgânica</b> nas sociedades modernas (exceto em situações de desregulação/anomia).</li>' +
        '<li><b>Karl Marx:</b> analisa a <b>divisão técnica/manufatureira</b> dentro da fábrica capitalista. Ao fragmentar o ofício em gestos repetitivos e separar o <b>trabalho intelectual</b> (quem planeja) do <b>trabalho manual</b> (quem executa), ela retira a autonomia do artesão, barateia a força de trabalho e aprofunda a <b>alienação</b>.</li>' +
        '<li><b>Divisão sexual e racial do trabalho:</b> a sociologia contemporânea mostra que o mercado também distribui funções segundo gênero e raça. Historicamente, o <b>trabalho produtivo</b> (remunerado, na esfera pública) foi associado aos homens, enquanto o <b>trabalho reprodutivo</b> (doméstico e de cuidado, não remunerado ou sub-remunerado) recaiu sobre as mulheres — em especial mulheres negras no Brasil, herdeiras de uma estrutura pós-escravista.</li></ul>',
      guarde: 'Divisão do trabalho nunca é apenas escolha técnica eficiente: ela produz interdependência (Durkheim), mas também hierarquia de classe, gênero e raça.'
    },
    {
      titulo: 'Taylorismo, Fordismo e Toyotismo: tabela comparativa',
      html: '<p>Ao longo do século XX, o capitalismo reorganizou o chão de fábrica para elevar a produtividade e responder às crises. O quadro abaixo resume o que o ENEM mais compara:</p>' +
        '<table class="tab"><tr><th>Critério</th><th>Taylorismo (início séc. XX)</th><th>Fordismo (1914–1970)</th><th>Toyotismo (pós-1970)</th></tr>' +
        '<tr><td><b>Organização</b></td><td>Cronometragem, estudo de tempos e movimentos</td><td>Linha de montagem com esteira rolante; fábrica verticalizada</td><td>Acumulação flexível, produção enxuta e terceirização</td></tr>' +
        '<tr><td><b>Estoque e oferta</b></td><td>Produção em série padronizada</td><td>Grandes estoques (<i>just in case</i>); produtos homogêneos</td><td>Estoque mínimo sob demanda (<i>just in time</i> e sistema <i>kanban</i>); produtos variados</td></tr>' +
        '<tr><td><b>Perfil operário</b></td><td>Superespecializado; não planeja, só executa</td><td>Superespecializado e repetitivo; ritmo ditado pela esteira</td><td><b>Polivalente</b> / multifuncional; opera várias máquinas e faz controle de qualidade</td></tr>' +
        '<tr><td><b>Regulação / consumo</b></td><td>Salário por produtividade e disciplina rígida</td><td>Consumo de massa + pacto fordista-keynesiano (emprego estável, sindicatos fortes nos países centrais)</td><td>Contratos flexíveis, metas, enxugamento de pessoal e enfraquecimento sindical</td></tr></table>' +
        '<div class="exemplo"><b>Por que o Fordismo entrou em crise nos anos 1970?</b> Choques do petróleo, saturação dos mercados padronizados e rigidez dos estoques gigantes abriram espaço para o <b>Toyotismo</b> (nascido na Toyota, Japão), integrado à revolução microeletrônica e às políticas neoliberais de desregulamentação.</div>',
      guarde: 'Fordismo = esteira, massa, estoque gigante e operário especialista. Toyotismo = demanda (just in time), estoque mínimo, terceirização e trabalhador polivalente.'
    },
    {
      titulo: 'Flexibilização, uberização, informalidade e trabalho de cuidado',
      html: '<p>A reestruturação produtiva pós-1970 transformou profundamente o emprego contemporâneo:</p>' +
        '<ul><li><b>Flexibilização, terceirização e pejotização:</b> empresas contratam prestadoras externas para reduzir encargos trabalhistas e substituem vínculos celetistas (CLT) por contratos temporários ou como pessoa jurídica ("pejotização"). Some-se a isso o <b>desemprego estrutural</b> — causado pela substituição permanente de postos por automação, robótica e inteligência artificial (diferente do <i>desemprego conjuntural</i>, ligado a crises econômicas passageiras).</li>' +
        '<li><b>Uberização (plataformização) e trabalho digital:</b> motoristas, entregadores e trabalhadores de microtarefas digitais operam sob <b>gerenciamento algorítmico</b> (o aplicativo define preços, rotas, bloqueios e avaliações). Embora sejam chamados de "parceiros" ou "empreendedores de si mesmos", assumem sozinhos custos de veículo, combustível e manutenção, sem férias remuneradas, descanso semanal ou previdência garantida — fenômeno analisado no Brasil por sociólogos como Ricardo Antunes e Ludmila Abílio.</li>' +
        '<li><b>Economia informal:</b> reúne trabalhadores sem carteira assinada nem proteção previdenciária (ambulantes, diaristas sem registro, bicos). No Brasil, não é um desvio temporário, mas uma característica histórica ligada à urbanização desigual e à concentração de renda.</li>' +
        '<li><b>Trabalho de cuidado (<i>care work</i>):</b> engloba o cuidado cotidiano de crianças, idosos, pessoas doentes ou com deficiência e os afazeres domésticos. É indispensável para que toda a sociedade e a economia funcionem, mas segue majoritariamente realizado por mulheres, frequentemente de modo não remunerado ou mal pago e sem reconhecimento social.</li></ul>',
      guarde: 'No trabalho plataformizado, a autonomia é muitas vezes aparente: o algoritmo substitui o capataz tradicional e transfere os custos do negócio para o trabalhador.'
    }
  ],

  dica: {
    itens: [
      ['Não confunda Taylorismo com Fordismo', 'Taylor criou a gerência científica (cronômetro, separação pensar/fazer). Ford aplicou Taylor à esteira rolante e adicionou produção em massa com consumo em massa.'],
      ['Just in time = Toyotismo', 'Viu "produção sob demanda", "estoque zero/mínimo", "kanban", "qualidade total" ou "trabalhador multifuncional/polivalente"? É Toyotismo (acumulação flexível).'],
      ['Desconfie de "autonomia total" nos aplicativos', 'No ENEM, a análise sociológica da uberização destaca a subordinação algorítmica, a extensão das jornadas e a perda de proteção trabalhista sob o discurso do empreendedorismo.'],
      ['Trabalho doméstico também é trabalho', 'O trabalho de cuidado e reprodutivo sustenta a reprodução da força de trabalho. Sua invisibilidade reforça a desigualdade de gênero no mercado formal.']
    ],
    mnemonico: 'T-F-T: Tempo (Taylor) · Fluxo na esteira (Ford) · Tudo flexível sob demanda (Toyotismo).',
    mnemonicoNota: 'Três letras para nunca trocar os modelos produtivos na hora da prova.'
  },

  resolvidos: [
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>A partir da década de 1970, grandes montadoras abandonaram progressivamente os imensos galpões de peças estocadas e as linhas rígidas voltadas a um único modelo padronizado. Em seu lugar, passaram a produzir lotes menores conforme os pedidos efetivos do mercado, recorrendo a fornecedores terceirizados, células de trabalho em equipe e operários capazes de operar múltiplos equipamentos e detectar falhas durante o próprio processo.</p><p>A transformação descrita no texto corresponde à consolidação do modelo produtivo conhecido como</p>',
        alternativas: {
          A: 'taylorismo, centrado na especialização extrema de um único movimento repetitivo.',
          B: 'fordismo clássico, baseado na verticalização fabril e na estocagem preventiva em massa.',
          C: 'artesanato corporativo, estruturado no domínio integral do ofício sem divisão técnica.',
          D: 'toyotismo, pautado na produção enxuta sob demanda e na polivalência do trabalhador.',
          E: 'mercantilismo manufatureiro, apoiado na proibição estatal de contratos terceirizados.'
        },
        correta: 'D'
      },
      passos: [
        'Sublinhe as palavras-chave da transição: "abandonaram galpões de peças estocadas" (estoque mínimo), "conforme os pedidos efetivos" (<i>just in time</i>), "terceirizados" e "múltiplos equipamentos" (<b>polivalência</b>).',
        'Cada uma dessas marcas define o <b>toyotismo</b> (ou acumulação flexível), que se consolidou justamente a partir dos anos 1970.',
        'Elimine: A e B descrevem exatamente o modelo anterior que está sendo abandonado; C e E pertencem a períodos pré-industriais.'
      ],
      atalho: 'Estoque mínimo + produção sob demanda + terceirização + operário polivalente = Toyotismo.'
    },
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Trabalhadores conectados a aplicativos de entrega e transporte urbano são frequentemente descritos pelas plataformas como "parceiros independentes" livres para escolher seus horários. Na prática cotidiana, porém, o sistema define unilateralmente o valor das corridas, penaliza recusas frequentes com menor oferta de chamados e exige jornadas prolongadas para cobrir combustível, manutenção do veículo e eventuais períodos de adoecimento sem cobertura salarial.</p><p>Do ponto de vista da Sociologia do Trabalho, o cenário retratado evidencia o processo de</p>',
        alternativas: {
          A: 'ampliação da seguridade social mediante a formalização automática dos vínculos digitais.',
          B: 'subordinação mediada por algoritmos e transferência dos riscos produtivos ao trabalhador.',
          C: 'eliminação da exploração econômica pela conversão de assalariados em proprietários de plataformas.',
          D: 'retorno ao pacto fordista de estabilidade empregatícia e redução negociada da jornada.',
          E: 'desaparecimento da divisão do trabalho em razão da autonomia plena nas cidades conectadas.'
        },
        correta: 'B'
      },
      passos: [
        'Observe o contraste central do texto: o discurso de "parceiro independente" versus a prática concreta (tarifa unilateral, punição por recusa, custos de manutenção e risco de adoecimento nas costas do trabalhador).',
        'Essa é a definição sociológica da <b>uberização / plataformização</b>: controle via <b>gerenciamento algorítmico</b> combinado à <b>transferência de riscos e custos</b> para quem trabalha.',
        'Elimine: A, C, D e E afirmam benefícios (formalização, propriedade, estabilidade fordista, autonomia plena) que o próprio texto desmente.'
      ],
      atalho: 'Aplicativo que define preço e pune recusa sem pagar custos nem previdência = subordinação algorítmica + transferência de riscos.'
    },
    {
      "questao": {
        "ano": "ENEM 2021",
        "enunciado": "<p>O uso de novas tecnologias envolve a assimilação de uma cultura empresarial na qual haja a integração entre as propostas de modernização tecnológica e a racionalização. Nem sempre o uso de novas tecnologias é apenas um processo técnico na medida em que pressupõe uma nova orientação no controle do capital, no processo produtivo e na qualificação da mão de obra. Dos diversos efeitos que derivaram dessa orientação, a terceirização, a precarização e a flexibilização aparecem com constância como características do paradigma flexível, em substituição ao modelo taylorista-fordista.</p><p class=\"q-fonte\">HERÉDIA, V. Novas tecnologias nos processos de trabalho: efeitos da reestruturação produtiva. Scripta Nova, n. 170, ago. 2004 (adaptado).</p><p>O uso de novas tecnologias relacionado ao controle empresarial é criticado no texto em razão da</p>",
        "alternativas": {
          "A": "operacionalização da tarefa laboral.",
          "B": "capacitação de profissionais liberais.",
          "C": "fragilização das relações de trabalho.",
          "D": "hierarquização dos cargos executivos.",
          "E": "aplicação dos conhecimentos da ciência."
        },
        "correta": "C"
      },
      "passos": [
        "O comando pergunta a razão da <i>crítica</i> no texto — procure efeitos negativos.",
        "A última frase cita três efeitos centrais do paradigma flexível: \"terceirização, precarização e flexibilização\".",
        "Todos esses fenômenos convergem para a <b>fragilização das relações de trabalho</b> (C)."
      ],
      "atalho": "Terceirização + precarização + flexibilização = fragilização dos vínculos trabalhistas (acumulação flexível)."
    },
    {
      "questao": {
        "ano": "ENEM 2020",
        "enunciado": "<p>O toyotismo, a partir dos anos 1970, teve grande impacto no mundo ocidental, quando se mostrou para os países avançados como uma opção possível para a superação de uma crise de acumulação.</p><p class=\"q-fonte\">ANTUNES, R. Os sentidos do trabalho: ensaio sobre a afirmação e a negação do trabalho. São Paulo: Boitempo, 2009 (adaptado).</p><p>A característica organizacional do modelo em questão, requerida no contexto de crise, foi o(a)</p>",
        "alternativas": {
          "A": "expansão dos grandes estoques.",
          "B": "incremento da fabricação em massa.",
          "C": "adequação da produção à demanda.",
          "D": "aumento da mecanização do trabalho.",
          "E": "centralização das etapas de planejamento."
        },
        "correta": "C"
      },
      "passos": [
        "O toyotismo nasceu para substituir o modelo fordista rígido numa crise de superprodução/acumulação.",
        "Sua marca principal é o sistema <i>just in time</i>: estoque mínimo e <b>adequação da produção à demanda</b> (C).",
        "Grandes estoques (A) e fabricação em massa (B) são marcas opostas (fordismo), e planejamento centralizado (E) é típico do taylorismo."
      ],
      "atalho": "Fordismo = produção em massa + estoque grande. Toyotismo = produção sob demanda (just in time) + estoque mínimo."
    }
  ],

  pegadinhas: [
    ['Achar que o Toyotismo "libertou" o trabalhador da pressão', 'Apesar de exigir um trabalhador mais qualificado e polivalente, o Toyotismo intensificou o ritmo por metas, reduziu quadros, ampliou a terceirização e enfraqueceu sindicatos.'],
    ['Confundir desemprego estrutural com desemprego conjuntural', 'Conjuntural vem de uma crise econômica temporária (cai o consumo, empresas demitem e depois recontratam). Estrutural vem da substituição definitiva de funções por máquinas, automação e novas tecnologias.'],
    ['Tratar o trabalho informal como sinônimo de preguiça ou ilegalidade criminal', 'Na Sociologia, informalidade significa ausência de registro trabalhista e proteção previdenciária — um traço estrutural da desigualdade brasileira, não crime.'],
    ['Ignorar o trabalho não remunerado como parte da economia', 'O trabalho doméstico e de cuidado não aparece diretamente no salário, mas é condição material para que trabalhadores formais existam e produzam diariamente.']
  ],

  checagem: [
    'O texto descreve produção rígida com grandes estoques (Fordismo) ou produção enxuta sob demanda (Toyotismo)?',
    'Na questão sobre trabalho por aplicativo, a alternativa desmascara a falsa autonomia ou reproduz a propaganda da plataforma?',
    'A causa do desemprego no enunciado é crise passageira (conjuntural) ou substituição tecnológica permanente (estrutural)?',
    'Se há dados sobre trabalho doméstico e cuidado, considerei a divisão sexual do trabalho e a dupla jornada feminina?'
  ],

  praticar: [
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>No início do século XX, a racionalização industrial promovida por Frederick Taylor e ampliada nas fábricas de Henry Ford baseava-se no cronômetro e na esteira mecânica. Os engenheiros estudavam cada gesto produtivo para eliminar movimentos considerados inúteis, enquanto o operário na linha de montagem repetia uma única operação simples ao longo de todo o turno, sem necessidade de conhecer o funcionamento completo do automóvel fabricado.</p><p>Uma consequência central desse modelo de organização do trabalho foi a</p>',
      alternativas: {
        A: 'separação rígida entre concepção intelectual e execução manual das tarefas.',
        B: 'exigência de trabalhadores polivalentes responsáveis pelo projeto e pela venda final.',
        C: 'eliminação da produção padronizada em favor de lotes artesanais personalizados.',
        D: 'descentralização das fábricas por meio de trabalho remoto em plataformas digitais.',
        E: 'redução drástica da produtividade industrial devido ao excesso de autonomia operária.'
      },
      correta: 'A',
      comentario: 'O núcleo do taylorismo-fordismo é a separação entre quem planeja/concebe (engenheiros e gerência) e quem apenas executa movimentos fragmentados na esteira, reduzindo a autonomia operária e elevando a padronização e a produtividade. B descreve o toyotismo (polivalência); C e D remetem ao artesanato e ao trabalho digital; E inverte os efeitos (a produtividade aumentou e a autonomia diminuiu).'
    },
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Pesquisas domiciliares nacionais no Brasil monitoram o tempo médio semanal dedicado a afazeres domésticos e cuidados de pessoas (crianças, idosos ou enfermos), comparando homens e mulheres conforme sua inserção no mercado de trabalho:</p><table class="q-tab"><tr><th>Condição no mercado de trabalho</th><th>Homens (horas/semana)</th><th>Mulheres (horas/semana)</th></tr><tr><td>Ocupados (com trabalho remunerado)</td><td>11,0 h</td><td>18,5 h</td></tr><tr><td>Não ocupados (fora do trabalho remunerado)</td><td>12,6 h</td><td>24,0 h</td></tr><tr><td><b>Média geral</b></td><td><b>11,7 h</b></td><td><b>21,3 h</b></td></tr></table><p class="q-fonte">Dados representativos da série histórica PNAD Contínua / IBGE (Outras Formas de Trabalho).</p><p>A leitura sociológica dos dados apresentados evidencia a persistência da</p>',
      alternativas: {
        A: 'equidade plena na distribuição das tarefas reprodutivas entre casais ocupados.',
        B: 'substituição do trabalho doméstico feminino pela atuação exclusiva dos homens ocupados.',
        C: 'divisão sexual do trabalho que impõe sobrecarga e dupla jornada às mulheres.',
        D: 'incompatibilidade natural entre qualificação feminina e cargos no mercado formal.',
        E: 'extinção do trabalho de cuidado não remunerado com o avanço da urbanização.'
      },
      correta: 'C',
      comentario: 'A tabela mostra que, mesmo quando inseridas no mercado de trabalho remunerado (ocupadas), as mulheres dedicam 18,5 h semanais ao trabalho doméstico e de cuidado contra 11,0 h dos homens ocupados — quase o dobro na média geral. Isso evidencia a divisão sexual do trabalho e a dupla jornada feminina. A, B e E contradizem diretamente os números; D recorre a um determinismo biológico falso ("incompatibilidade natural").'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>Para reduzir custos fixos e ganhar velocidade diante das oscilações do mercado global, uma indústria de eletrodomésticos transferiu limpeza, segurança, logística e montagem de componentes eletrônicos para pequenas empresas prestadoras de serviços, mantendo em seu quadro próprio apenas o núcleo de gestão e marca. Embora os terceirizados trabalhem lado a lado no mesmo complexo industrial, recebem salários menores, têm maior rotatividade e pertencem a sindicatos fragmentados.</p><p>No contexto da reestruturação produtiva contemporânea, essa estratégia empresarial tende a provocar o(a)</p>',
      alternativas: {
        A: 'fortalecimento da negociação coletiva unificada de toda a categoria profissional.',
        B: 'retorno à fábrica verticalizada fordista com garantia de emprego vitalício.',
        C: 'equiparação imediata de benefícios trabalhistas entre contratantes e subcontratados.',
        D: 'supressão das metas de produtividade em benefício do ritmo artesanal.',
        E: 'precarização das relações laborais e diluição da capacidade de organização sindical.'
      },
      correta: 'E',
      comentario: 'A terceirização ampla, típica da acumulação flexível (toyotismo e reformas neoliberais), busca cortar custos fixos externalizando etapas produtivas, o que frequentemente resulta em menores salários, maior rotatividade (precarização) e fragmentação da representação sindical. A, B, C e D afirmam o contrário do processo descrito.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>Nos últimos anos, caixas de supermercado, atendentes bancários e operadores de pedágio viram seus postos reduzidos de forma duradoura após a instalação de terminais de autoatendimento, aplicativos financeiros e cobrança eletrônica. Sem absorção equivalente em novos empregos formais com carteira assinada, parcela expressiva dessa força de trabalho migrou para vendas ambulantes, serviços esporádicos e atividades sem contribuição previdenciária.</p><p>O encadeamento descrito no texto articula, respectivamente, os fenômenos do(a)</p>',
      alternativas: {
        A: 'desemprego conjuntural e expansão do Estado de bem-estar social.',
        B: 'desemprego estrutural e ampliação da economia informal.',
        C: 'pleno emprego keynesiano e formalização da mão de obra urbana.',
        D: 'solidariedade mecânica e fortalecimento das corporações de ofício.',
        E: 'mais-valia absoluta e retração do setor de serviços contemporâneo.'
      },
      correta: 'B',
      comentario: 'A eliminação permanente de postos por automação e novas tecnologias caracteriza o desemprego estrutural (diferente do conjuntural, que é passageiro em recessões). A migração para vendas ambulantes e serviços sem carteira assinada nem previdência caracteriza a ampliação da economia informal. A troca estrutural por conjuntural e cita expansão do bem-estar social; C, D e E são incompatíveis com o cenário.'
    },
    {
      ano: 'ENEM · 780+',
      enunciado: '<p>Estudos recentes da Sociologia do Trabalho sobre o capitalismo de plataforma observam que o controle sobre trabalhadores digitais já não depende de um supervisor presencial vigiando a linha de montagem. Em seu lugar, combinam-se dois mecanismos: de um lado, a "gamificação" — bônus por metas, rankings e notificações que estimulam o indivíduo a competir consigo mesmo —; de outro, a internalização do discurso de que cada trabalhador é uma "empresa de si mesmo", responsável exclusivo por seu sucesso ou fracasso.</p><p>Na análise crítica mencionada, a combinação desses dois mecanismos opera para</p>',
      alternativas: {
        A: 'assegurar ao trabalhador controle coletivo sobre os algoritmos que definem sua remuneração.',
        B: 'reduzir a intensidade das jornadas ao substituir a busca por lucro pelo lazer digital.',
        C: 'eliminar a subordinação capitalista ao transformar o prestador de serviço em acionista.',
        D: 'capturar a subjetividade do trabalhador e naturalizar a autoexploração sob aparência de autonomia.',
        E: 'restabelecer os direitos trabalhistas clássicos por meio da concorrência individual por metas.'
      },
      correta: 'D',
      comentario: 'O conceito sociológico (trabalhado por autores como Ricardo Antunes, Giovanni Alves e Byung-Chul Han / Ludmila Abílio) mostra que a gestão por metas gamificadas somada à ideologia do "empreendedor de si mesmo" captura a subjetividade do trabalhador: ele se submete a jornadas exaustivas e se culpa pelo cansaço ou baixa renda (autoexploração), ocultando a relação de subordinação sob a aparência de liberdade. A, B, C e E descrevem ilusões desmentidas pela análise crítica.'
    },
    {
      "ano": "ENEM 2021",
      "enunciado": "<p>Seu turno de trabalho acabou, você já está em casa e é hora do jantar da família. Mas, em vez de relaxar, você começa a pensar na possibilidade de ter recebido alguma mensagem importante no e-mail profissional ou no grupo de WhatsApp da empresa. Imediatamente, você fica distante. Momentos depois, com alguns toques na tela do celular, você está de volta ao ambiente de trabalho. O jantar e a família ficaram em segundo plano.</p><p class=\"q-fonte\">A simples vontade de checar mensagens do trabalho pós-expediente prejudica sua saúde e a de sua família. Disponível em: www.bbc.com. Acesso em: 4 dez. 2018.</p><p>O texto indica práticas nas relações cotidianas do trabalho que causam para o indivíduo a</p>",
      "alternativas": {
        "A": "proteção da vida privada.",
        "B": "ampliação de atividades extras.",
        "C": "elevação de etapas burocráticas.",
        "D": "diversificação do lazer recreativo.",
        "E": "desobrigação de afazeres domésticos."
      },
      "correta": "B",
      "comentario": "Ao checar e-mails e grupos profissionais fora do expediente, o trabalhador estende informalmente sua jornada dentro de casa — ampliando suas atividades extras de trabalho (B) e prejudicando o descanso."
    },
    {
      "ano": "ENEM 2023",
      "enunciado": "<p>Por trás da \"mágica\" do Google Assistant de sua capacidade de interpretar 26 idiomas está uma enorme equipe de linguistas distribuídos globalmente, trabalhando como subcontratados, que devem rotular tediosamente os dados de treinamento para que funcione. Eles ganham baixos salários e são rotineiramente forçados a trabalhar horas extras não remuneradas. A inteligência artificial não funciona com um pozinho mágico. Ela funciona por meio de trabalhadores que treinam algoritmos incansavelmente até que eles automatizem seus próprios trabalhos.</p><p class=\"q-fonte\">A Inteligência Artificial (IA) da economia freelancer está vindo atrás de você. Disponível em: https://mittechreview.com.br. Acesso em: 6 out. 2021 (adaptado).</p><p>O texto critica a mudança tecnológica em razão da seguinte consequência:</p>",
      "alternativas": {
        "A": "Diversificação da função.",
        "B": "Mobilidade da população.",
        "C": "Autonomia do empregado.",
        "D": "Concentração da produção.",
        "E": "Invisibilidade do profissional."
      },
      "correta": "E",
      "comentario": "A aparência de \"mágica\" automática da IA oculta o trabalho humano mal remunerado e subcontratado que treina os algoritmos, produzindo a invisibilidade do profissional (E)."
    },
    {
      "ano": "ENEM 2020",
      "enunciado": "<p>Nas últimas décadas, uma acentuada feminização no mundo do trabalho vem ocorrendo. Se a participação masculina pouco cresceu no período pós-1970, a intensificação da inserção das mulheres foi o traço marcante. Entretanto, essa presença feminina se dá mais no espaço dos empregos precários, onde a exploração, em grande medida, se encontra mais acentuada.</p><p class=\"q-fonte\">NOGUEIRA, C. M. As trabalhadoras do telemarketing: uma nova divisão sexual do trabalho? In: ANTUNES, R. et al. Infoproletários: degradação real do trabalho virtual. São Paulo: Boitempo, 2009.</p><p>A transformação descrita no texto tem sido insuficiente para o estabelecimento de uma condição de igualdade de oportunidade em virtude da(s)</p>",
      "alternativas": {
        "A": "estagnação de direitos adquiridos e do anacronismo da legislação vigente.",
        "B": "manutenção do status quo gerencial e dos padrões de socialização familiar.",
        "C": "desestruturação da herança patriarcal e das mudanças do perfil ocupacional.",
        "D": "disputas na composição sindical e da presença na esfera político-partidária.",
        "E": "exigências de aperfeiçoamento profissional e de habilidades na competência diretiva."
      },
      "correta": "B",
      "comentario": "Apesar do aumento da entrada feminina no mercado, a concentração em cargos precários persiste pela manutenção da hierarquia gerencial tradicional e dos papéis familiares desiguais (status quo gerencial e socialização familiar, B)."
    },
    {
      "ano": "ENEM 2019",
      "enunciado": "<p>No sistema capitalista, as muitas manifestações de crise criam condições que forçam a algum tipo de racionalização. Em geral, essas crises periódicas têm o efeito de expandir a capacidade produtiva e de renovar as condições de acumulação. Podemos conceber cada crise como uma mudança do processo de acumulação para um nível novo e superior.</p><p class=\"q-fonte\">HARVEY, D. A produção capitalista do espaço. São Paulo: Annablume, 2005 (adaptado).</p><p>A condição para a inclusão dos trabalhadores no novo processo produtivo descrito no texto é a</p>",
      "alternativas": {
        "A": "associação sindical.",
        "B": "participação eleitoral.",
        "C": "migração internacional.",
        "D": "qualificação profissional.",
        "E": "regulamentação funcional."
      },
      "correta": "D",
      "comentario": "Cada reestruturação pós-crise eleva o patamar tecnológico e produtivo; para manter-se inserido nesse novo nível, o trabalhador precisa atender às exigências de qualificação profissional (D)."
    }
  ]
};
