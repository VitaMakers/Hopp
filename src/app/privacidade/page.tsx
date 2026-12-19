import Link from "next/link";
import type { Metadata } from "next";
import { APP_NAME } from "@/lib/env";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: `Como o ${APP_NAME} coleta, usa e protege dados pessoais, de acordo com a LGPD.`,
};

const CONTACT = "contato@vitamakers.com.br";
const UPDATED = "19 de dezembro de 2026";
// Fill in to show the company's registration on the page (LGPD art. 9, II).
const COMPANY = "Vita Makers";
const CNPJ = "";
const ADDRESS = "";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/" className="text-sm text-stone-500 hover:text-stone-900">
        ← Voltar
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-stone-900">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-stone-500">Última atualização: {UPDATED}</p>

      <div className="mt-8 flex flex-col gap-6 text-[15px] leading-relaxed text-stone-700">
        <p>
          Esta Política explica como o <strong>{APP_NAME}</strong> trata dados pessoais, de acordo com a Lei Geral de
          Proteção de Dados (Lei nº 13.709/2018 — LGPD): quais dados, para quê, com base em quê, com quem, por quanto
          tempo e como você exerce os seus direitos.
        </p>

        <Section title="1. Quem é o responsável">
          <p>
            O {APP_NAME} é operado por <strong>{COMPANY}</strong>
            {CNPJ ? <>, CNPJ {CNPJ}</> : null}
            {ADDRESS ? <>, com endereço em {ADDRESS}</> : null}.
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Dados de quem tem conta</strong> (criadores de páginas e agências): somos o <em>controlador</em>.
            </li>
            <li>
              <strong>Dados de quem visita uma página ou preenche um formulário dela</strong>: o <em>controlador</em> é o
              dono daquela página, que decide o que coletar e o que fazer com isso. O {APP_NAME} é o <em>operador</em>:
              guarda e processa esses dados em nome dele, só para prestar o serviço.
            </li>
          </ul>
          <p className="mt-2">
            Canal de atendimento ao titular (encarregado de dados):{" "}
            <a className="underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
          </p>
        </Section>

        <Section title="2. Dados que tratamos">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Conta:</strong> e-mail, senha (guardada cifrada, nunca em texto), nome e endereço da página e o
              conteúdo que você publica (textos, imagens, vídeos, links).
            </li>
            <li>
              <strong>Visitas às páginas:</strong> visualizações e toques nos botões; de onde a visita veio (site de
              origem e parâmetros de campanha, como utm_source); cidade e país aproximados, deduzidos pela rede (sem GPS;
              coordenadas arredondadas a cerca de 11 km); tipo, sistema, navegador e modelo do aparelho; e um código
              aleatório guardado no navegador para saber se a visita é nova ou repetida. <strong>Não guardamos o
              endereço IP</strong> e nada disso identifica nome, e-mail ou telefone.
            </li>
            <li>
              <strong>Formulários e cadastros das páginas:</strong> o que a pessoa escreve (por exemplo, e-mail,
              WhatsApp ou respostas).
            </li>
            <li>
              <strong>Pagamentos:</strong> tratados pela Stripe. Não guardamos números de cartão.
            </li>
          </ul>
        </Section>

        <Section title="3. Para que usamos e com base em quê (LGPD, art. 7º)">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Criar e manter a sua conta e publicar a sua página</strong> — execução de contrato.
            </li>
            <li>
              <strong>Cobrar assinaturas e emitir comprovantes</strong> — execução de contrato e cumprimento de obrigação
              legal (fiscal).
            </li>
            <li>
              <strong>Estatísticas de visitas para o dono da página</strong> — legítimo interesse do dono da página em
              entender o alcance dela, com dados mínimos, sem IP e com prazo de guarda curto. Você pode se opor: navegadores
              com o sinal <em>Global Privacy Control</em> não recebem o código de visitante.
            </li>
            <li>
              <strong>Pixels de anúncios e medição de terceiros</strong> (Meta, TikTok, Google Analytics, Microsoft Clarity)
              — <strong>consentimento</strong>: só são carregados depois que o visitante toca em “Aceitar” no aviso da
              página. Recusar não limita o uso da página.
            </li>
            <li>
              <strong>Responder quem preenche um formulário</strong> — consentimento dado ao enviar, para a finalidade
              indicada no próprio formulário.
            </li>
            <li>
              <strong>Segurança e prevenção a abusos</strong> (limites de envio, registros técnicos) — legítimo interesse e
              exercício regular de direitos.
            </li>
          </ul>
          <p className="mt-2">Não vendemos dados pessoais e não os usamos para anúncios próprios.</p>
        </Section>

        <Section title="4. Com quem compartilhamos">
          <p>Apenas com operadores que viabilizam o serviço, sob contrato e só para essa finalidade:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Supabase — banco de dados, login e armazenamento de arquivos;</li>
            <li>Vercel — hospedagem e entrega das páginas;</li>
            <li>Stripe — pagamentos e assinaturas.</li>
          </ul>
          <p className="mt-2">
            Conteúdos que o dono da página incorpora a ela (vídeos do YouTube, músicas do Spotify, mapas do Google,
            agendas online) são carregados desses serviços, que recebem a visita conforme as políticas deles. Os pixels da
            seção 3 só recebem dados depois do consentimento.
          </p>
        </Section>

        <Section title="5. Transferência internacional">
          Alguns desses operadores (como Stripe, Supabase e Vercel) podem processar dados fora do Brasil, inclusive nos
          Estados Unidos. Essas transferências se baseiam no art. 33 da LGPD, com cláusulas contratuais e garantias de
          proteção equivalentes oferecidas por esses fornecedores.
        </Section>

        <Section title="6. Cookies e armazenamento no navegador">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Essenciais:</strong> mantêm você conectado ao painel e lembram qual página você está editando.
            </li>
            <li>
              <strong>Estatísticas próprias:</strong> o código aleatório de visitante descrito na seção 2 (pode ser apagado
              limpando os dados do navegador).
            </li>
            <li>
              <strong>Terceiros (pixels):</strong> só depois de “Aceitar”. A escolha pode ser mudada a qualquer momento no
              link “Preferências de cookies”, no fim da página.
            </li>
          </ul>
        </Section>

        <Section title="7. Por quanto tempo guardamos">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Visitas:</strong> após 6 meses, perdem o código de visitante, o modelo do aparelho e as coordenadas;
              após 13 meses, são apagadas.
            </li>
            <li>
              <strong>Conta, páginas, contatos e respostas de formulários:</strong> enquanto a conta existir. Ao excluir a
              conta, tudo é apagado na hora, incluindo imagens enviadas e o cadastro de cliente na Stripe.
            </li>
            <li>
              <strong>Dados fiscais de pagamentos:</strong> pelo prazo exigido em lei.
            </li>
          </ul>
        </Section>

        <Section title="8. Seus direitos (LGPD, art. 18)">
          <p>
            Você pode pedir confirmação e acesso aos seus dados, correção, anonimização, bloqueio ou eliminação,
            portabilidade, informação sobre compartilhamento, e revogar consentimentos. Quem tem conta pode fazer parte disso
            sozinho em <strong>Configurações</strong>: “Baixar meus dados” (cópia completa) e “Excluir conta”.
          </p>
          <p className="mt-2">
            Para os demais pedidos, escreva para <a className="underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>; respondemos
            em até 15 dias. Se o pedido for sobre dados enviados em uma página, ele é encaminhado ao dono daquela página,
            que é o responsável por eles. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em{" "}
            <a className="underline" href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">
              gov.br/anpd
            </a>
            .
          </p>
        </Section>

        <Section title="9. Segurança">
          Conexão sempre cifrada (HTTPS), senhas cifradas, acesso aos dados restrito por conta no próprio banco de dados,
          arquivos enviados apenas em formatos de imagem e vídeo seguros, e controles contra abuso. Se houver um incidente
          de segurança com risco relevante, avisaremos os afetados e a ANPD, como manda a lei.
        </Section>

        <Section title="10. Crianças e adolescentes">
          O serviço não é destinado a menores de 18 anos para criar contas. Donos de páginas voltadas a esse público devem
          seguir o art. 14 da LGPD.
        </Section>

        <Section title="11. Alterações">
          Podemos atualizar esta Política. A data no topo indica a última revisão. Mudanças relevantes serão avisadas pelos
          canais do serviço.
        </Section>

        <p className="text-sm text-stone-500">
          Dúvidas? Fale com a gente: <a className="underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-1.5 text-lg font-semibold text-stone-900">{title}</h2>
      <div className="text-stone-700">{children}</div>
    </section>
  );
}
