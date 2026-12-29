/* Configuração pública do Supabase (nuvem).
   Enquanto url e anonKey estiverem vazias, o app opera 100% no modo local/offline original.
   A anonKey é pública por design — a proteção real fica no RLS (supabase/schema.sql).
   NUNCA coloque a service_role key aqui. */
window.PROMOVER_CLOUD_CONFIG = {
  url: 'https://nyfvdtnnbqkjfvjvgile.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55ZnZkdG5uYnFramZ2anZnaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NDQzNTgsImV4cCI6MjExNDEyMDM1OH0.aW-yV7h42KxnSw7JeyYsT2bO2AvAtWV1k7Ehx8G0Nb4',
  modoVisitante: false
};
