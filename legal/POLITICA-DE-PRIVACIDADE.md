<!--
  RASCUNHO DE TRABALHO — não é aconselhamento jurídico.
  Revisar com um advogado/especialista em LGPD antes de publicar,
  especialmente a lista de operadores de dados (processadores de
  pagamento reais) e os prazos de retenção.
-->

# Política de Privacidade — bazaar.oseu / Bizarre Bazaar

Última atualização: [data]

## 1. Quem é o controlador

[Nome completo ou razão social], [CPF ou CNPJ], contato para assuntos de
privacidade: [e-mail de contato].

## 2. O que o site em si coleta

O site (bazaaroseu.com, bizarrebazaar.com e o espelho .onion) não usa
cookies de rastreamento, não roda scripts de analytics de terceiros e não
carrega recursos de nenhuma CDN externa — é um arquivo autocontido. Isso
vale para a navegação e o catálogo.

**Isso muda no momento do checkout**, porque processar um pagamento real
exige, pela própria natureza do pagamento, que dados sejam enviados a um
processador de pagamento. É sobre isso que trata o restante desta política.

## 3. O que os processadores de pagamento coletam

Quando você escolhe uma forma de pagamento, os seguintes dados são
processados diretamente pelo respectivo provedor, segundo a política de
privacidade dele:

- **Cartão (Stripe):** dados do cartão, e-mail, IP e dados de dispositivo
  para prevenção de fraude. [link para a política de privacidade da Stripe]
- **Pix ([nome do provedor]):** dados bancários/chave Pix do pagador,
  conforme exigido pelo Banco Central para o funcionamento do Pix. [link]
- **Criptomoedas (BTCPay Server, instância própria):** o endereço de
  carteira de origem fica registrado publicamente na blockchain (isso é
  inerente a como blockchains públicas funcionam, não um recurso nosso);
  nosso servidor BTCPay registra o endereço de destino e o valor da fatura.

Nós **recebemos de volta** desses provedores apenas: confirmação de
pagamento, valor, referência do pedido e, quando aplicável, o endereço de
carteira informado para entrega do colecionável NFT. Nunca vemos nem
armazenamos números de cartão completos.

## 4. Base legal (LGPD)

Tratamos os dados necessários à compra com base na execução do contrato de
compra e venda (Art. 7º, V, LGPD) e, quando aplicável, no cumprimento de
obrigação legal (registros fiscais).

## 5. Retenção

Mantemos um registro simples dos pedidos pagos (referência, valor, data,
provedor) pelo prazo exigido pela legislação fiscal aplicável
([confirmar prazo com contador — tipicamente 5 anos no Brasil]). Não
mantemos cópia dos dados de pagamento em si — esses ficam apenas com o
respectivo processador.

## 6. Compartilhamento com terceiros

Compartilhamos dados estritamente necessários à compra com: Stripe
(cartão), [nome do provedor de Pix] (Pix), e nossa própria instância BTCPay
Server (cripto — não é compartilhamento com terceiro, é infraestrutura
própria). Não vendemos nem compartilhamos dados para fins de marketing com
ninguém.

## 7. Seus direitos (LGPD)

Você pode solicitar, a qualquer momento, em [e-mail de contato]:

- confirmação da existência de tratamento de dados;
- acesso aos dados que mantemos sobre você (o registro de pedido, não os
  dados de pagamento em si, que ficam com o processador);
- correção de dados incompletos ou desatualizados;
- eliminação dos dados, quando legalmente possível (registros fiscais têm
  prazo mínimo de retenção obrigatório);
- revogação de consentimento, quando o tratamento se basear em
  consentimento.

## 8. Acesso via Tor

Visitantes que acessam pelo endereço .onion têm seu IP real protegido pela
própria rede Tor — nosso servidor não vê, e não tenta ver, o IP de origem
desses visitantes. Visitantes que acessam pelo .com via navegador comum
têm seu IP tratado como qualquer acesso web padrão (logs de servidor
padrão, sem rastreamento adicional).

## 9. Segurança

Adotamos medidas razoáveis de segurança para proteger os dados que
mantemos. Nenhum sistema é 100% seguro; em caso de incidente relevante,
notificaremos conforme exigido pela LGPD.

## 10. Menores de idade

Este site não é direcionado a menores de 18 anos e não coletamos
intencionalmente dados de crianças ou adolescentes.

## 11. Alterações desta política

Podemos atualizar esta política; a data no topo indica a última revisão.

## 12. Contato

Para qualquer assunto relacionado a dados pessoais: [e-mail de contato].
