/* Configuração pública do Supabase (nuvem).
   Enquanto url e anonKey estiverem vazias, o app opera 100% no modo local/offline original.
   A anonKey é pública por design — a proteção real fica no RLS (supabase/schema.sql).
   NUNCA coloque a service_role key aqui. */
window.PROMOVER_CLOUD_CONFIG = {
  url: '',
  anonKey: '',
  modoVisitante: false
};
