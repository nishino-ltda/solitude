# Solitude - Casos de Uso, Atores e Estratégia TDD

Este documento descreve de forma exaustiva os atores do sistema Solitude e as suas respectivas interações (Casos de Uso), além de definir a estratégia de testes unitários e de integração orientados a TDD (Test-Driven Development).

## 1. Atores do Sistema

1. **Usuário Titular (Pod Owner)**: A pessoa que detém controle soberano sobre seu Pod (dados, permissões e identidade WebID).
2. **Conexão Social / Seguidor (Other WebID)**: Outro usuário na rede Solid interagindo socialmente.
3. **Provedor de Saúde (Laboratório / Clínica / Médico)**: Entidade externa que gera laudos de exames (FHIR) ou solicita acesso aos dados médicos do Usuário.
4. **Aplicação Cliente (App Client)**: Aplicações web ou mobile (ex: Solitude Dashboard) que agem em nome do Usuário, solicitando acesso via OIDC.
5. **Agente de IA (AI Scraper / Model Trainer)**: Robôs, indexadores e crawlers que leem dados públicos e devem respeitar as preferências do `cc:Signals`.

---

## 2. Interações e Casos de Uso (Use Cases)

### Módulo 1: Identidade e Gestão do Pod
- **UC1.1 - Provisionamento de Pod**: O Usuário cria seu WebID e provisiona seu Pod no Community Solid Server.
- **UC1.2 - Autenticação Descentralizada**: A Aplicação Cliente Autentica o Usuário via Solid-OIDC usando seu WebID.
- **UC1.3 - Gestão de Permissões Básicas (ACL/WAC)**: O Usuário define permissões granulares de Leitura/Escrita/Controle (Read, Write, Append, Control) para pastas ou arquivos específicos (ex: tornar uma foto pública, ou um documento privado).

### Módulo 2: Ecossistema Social e Compartilhamento
- **UC2.1 - Atualização de Perfil**: O Usuário edita seu perfil público no WebID (nome, avatar, bio).
- **UC2.2 - Seguir Outro Usuário**: O Usuário adiciona a Conexão Social (outro WebID) à sua lista de "seguindo", enviando uma notificação (LDN ou ActivityPub).
- **UC2.3 - Visualização de Feed Agregado**: O Usuário acessa seu painel e visualiza os posts agregados das Conexões Sociais que segue.
- **UC2.4 - Publicar Conteúdo**: O Usuário cria uma nova publicação em seu Pod.
- **UC2.5 - Compartilhamento (Repost/Boost)**: O Usuário tenta recompartilhar um post de uma Conexão Social. O sistema valida as permissões originais do autor antes de permitir a ação.

### Módulo 3: Saúde e Ingestão de Dados (FHIR)
- **UC3.1 - Ingestão Externa Não Solicitada**: O Provedor de Saúde envia um payload FHIR assinado criptograficamente contendo um laudo de exame para a *Inbox Pública* do Pod do Usuário.
- **UC3.2 - Verificação e Aprovação de Laudo**: O Usuário abre a Inbox, o sistema verifica a assinatura do Provedor de Saúde, e o Usuário aprova a movimentação do laudo para a pasta privada do seu Health Record.
- **UC3.3 - Visualização Médica**: O Usuário acessa sua "FHIR Gallery" para ler os dados de seu prontuário renderizados de forma legível.
- **UC3.4 - Solicitação de Acesso Médico**: Um Médico solicita acesso temporário de leitura aos dados de saúde do Usuário.
- **UC3.5 - Concessão e Revogação**: O Usuário concede o acesso ACL ao WebID do Médico, e posteriormente, decide revogar essa credencial.

### Módulo 4: Licenciamento Ético de IA (AI Consent)
- **UC4.1 - Definição de Consentimento Global**: O Usuário configura no painel se autoriza a mineração de dados em seu Pod para treinamento de IA e geração de mídias (`cc:Signals`).
- **UC4.2 - Consentimento por Recurso**: O Usuário anexa restrições específicas de IA aos metadados de uma imagem específica, sobrescrevendo a regra global.
- **UC4.3 - Leitura e Respeito aos Sinais por Máquina**: O Agente de IA acessa um recurso público no Pod, processa o JSON-LD associado, identifica a restrição de "Não Usar para Treinamento" e não consolida a ingestão daqueles dados.

---

## 3. Considerações para TDD (Test-Driven Development)

Para garantir que a implementação acompanhe rigorosamente os Casos de Uso descritos sem perda de qualidade, aplicaremos TDD do backend ao frontend.

### A. Estratégia Abordagem (Red-Green-Refactor)
1. **Escrever o teste primeiro** descrevendo o comportamento exato esperado do Ator na interação com o sistema (Casos de Falha e Sucesso).
2. **Garantir que o teste falha** (Red).
3. **Escrever o código mínimo** através dos componentes React, bibliotecas do Solid (como `inrupt/solid-client`), ou configurações do CSS para o teste passar (Green).
4. **Refatorar** para melhorar qualidade de código.

### B. Especificação de Testes por Módulos

#### Módulo 1 (Pod & Auth) [Testes de Integração com o CSS]
- **Teste**: `should fail to write a file to a private folder without authentication` -> Tentar salvar um arquivo numa rota privada via Fetch comum. Deve retornar 401.
- **Teste**: `should persist fine-grained WAC policies correctly` -> Alterar ACL via script e testar um ator tentando ler e receber 403, e outro recebendo 200.

#### Módulo 2 (Social) [Testes Unitários / Integração Node]
- **Teste**: `should parse follower feed aggregating from multiple WebIDs` -> Mockar respostas de 3 pods com RDF e validar a lista unificada renderizada no Dashboard.
- **Teste**: `should block repost if original poster disabled sharing permissions` -> Ao chamar função de repost, jogar exceção ou exibir disabled block se metadado `ex:allowRepost` for falso.

#### Módulo 3 (FHIR Inbox) [Testes Unitários e Criptográficos]
- **Teste**: `should validate lab's cryptographic signature in the FHIR payload` -> Enviar payload mal assinado. Função validadora deve retornar falso.
- **Teste**: `should correctly move payload from Inbox to private FHIR directory after approval` -> Simular clique em "Aprovar"; testar exclusão na Inbox local e criação coerente na pasta privada.

#### Módulo 4 (AI Consent) [Testes de Validação RDF]
- **Teste**: `should append cc:Signals to resource metadata file (.meta or .acl)` -> Fornecer arquivo sem meta. Executar função de setup de AI Consent, e validar a leitura correta dos literais RDF (que negam scraping).
- **Teste**: `general AI preference should cascade over individual files unless overridden` -> O teste valida a hierarquia semântica se houver herança das regras de permissões por pasta.

---
*Este documento será atualizado constantemente conforme novos Atores e interações se formem no ciclo de TDD.*
