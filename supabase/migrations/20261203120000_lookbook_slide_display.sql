-- Mise en page lookbook par visuel (CRM) : cadre + ratio. Vide = auto (emplacement moodboard).

alter table public.lookbook_slides
  add column if not exists frame_style text not null default '',
  add column if not exists piece_aspect text not null default '';

comment on column public.lookbook_slides.frame_style is 'bare | archive | polaroid · vide = auto slot';
comment on column public.lookbook_slides.piece_aspect is 'portrait | square | landscape · vide = auto slot';