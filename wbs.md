# Estrutura Analítica do Projeto (EAP / WBS) - Solitude

Abaixo está o detalhamento estruturado para o desenvolvimento do **Solitude**, incorporando os novos requisitos de ingestão de dados de saúde (FHIR) por laboratórios, compartilhamento social descentralizado e a **Estratégia TDD (Test-Driven Development)** focada em Casos de Uso.

## 0. Planejamento TDD e Arquitetura de Testes
- 0.1 Mapeamento Extensivo de Casos de Uso e Atores (Ref: `use_cases_tdd.md`).
- 0.2 Configuração do ambiente de testes unitários e de integração (Jest / Vitest / Testing Library).
- 0.3 Mock e Instância de Teste Automático do Community Solid Server (CSS).

## 1. Fundação e Infraestrutura de Dados (Pod)
- 1.1 Configuração do Community Solid Server (CSS) via Docker.
- 1.2 Implementação do Sistema de Identidade Descentralizada (WebID).
- 1.3 Estruturação dos Contêineres de Dados Pessoais (Pastas e Estruturas OIDC).
- 1.4 Gerenciamento Básico de Permissões (WAC/ACL).
- *1.5 [TDD] Cobertura de testes de Auth e Políticas WAC.*

## 2. Ecossistema Social e Compartilhamento
- 2.1 Gerenciamento do Perfil WebID de Usuário.
- 2.2 Sistema de Seguidores e Seguindo (Assinatura de WebIDs).
- 2.3 **Visualização de Feed**: Agregação do conteúdo dos WebIDs seguidos.
- 2.4 **Sistema de Compartilhamento (Repost / Boost)**: 
  - 2.4.1 Criar a capacidade de recompartilhar um post visto no feed para seus próprios seguidores.
  - 2.4.2 Gerenciamento detalhado de Permissões de Compartilhamento.
- *2.5 [TDD] Cobertura de testes dos fluxos de permissões de Feed e Repost.*

## 3. Integração de Saúde (FHIR) e Ingestão Externa
- 3.1 Definição do Modelo de Dados FHIR dentro do Pod.
- 3.2 Visualizador de Prontuário de Paciente Eletrônico (Health Record Viewer).
- 3.3 **Ingestão Externa (Laboratórios, Clínicas, etc.)**:
  - 3.3.1 Criação de uma "Caixa de Entrada" (Inbox) pública no Pod.
  - 3.3.2 Sistema de Aprovação: Interface para que o usuário aprove payloads de laboratório.
  - 3.3.3 Verificação de Assinaturas (Garantir autoria criptográfica).
- 3.4 Controle de Acesso Granular (Concessão/Revogação a médicos).
- *3.5 [TDD] Validação rigorosa dos parsers FHIR, Testes de manipulação da Inbox e Autenticidade Criptográfica.*

## 4. Licenciamento Ético de IA (AI Consent)
- 4.1 Definição e integração de permissões `cc:Signals` (Legíveis por Máquina).
- 4.2 Dashboard de Configuração de Privacidade para treinamento de IA e Geração Sintética.
- 4.3 Acoplamento da Licença aos Metadados do Arquivo.
- *4.4 [TDD] Cobertura de testes em leitura/escrita RDF de metadados cc:Signals.*

## 5. Aplicação Frontend (App & Dashboard)
- 5.1 Estruturação da Interface (React + Vite + Tailwind CSS).
- 5.2 Interface do Fluxo de Login Unificado.
- 5.3 Painel de Controle de Arquivos e Permissões.
- 5.4 Tela de Feed Social.
- 5.5 Galeria de Saúde (FHIR Gallery).
