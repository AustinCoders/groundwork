revoke all on table public.cert_tracks, public.certificates from public, anon, authenticated;

revoke execute on function private.ist_today() from public;
