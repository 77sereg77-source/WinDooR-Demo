import { api, h, run, toast, pageHead, field } from './core.js';

export default async function account(box) {
  const { user } = await api('/auth/me');
  const password = (autocomplete) => h('input', { type: 'password', className: 'input', required: true, autocomplete });
  const current = password('current-password');
  const next = password('new-password');
  next.minLength = 10;
  const repeat = password('new-password');
  const submit = h('button', { className: 'btn' }, 'Change password');
  const signOut = h('button', {
    type: 'button', className: 'btn btn--quiet',
    onclick: () => run(signOut, async () => {
      await api('/auth/logout', { method: 'POST' });
      location.href = '/admin/login.html';
    }),
  }, 'Sign out');

  box.replaceChildren(
    pageHead('Account', 'Signed in as ' + user.email, signOut),
    h('form', {
      className: 'form panel panel--narrow',
      onsubmit: async (e) => {
        e.preventDefault();
        if (next.value !== repeat.value) {
          toast('The new passwords do not match.', true);
          return repeat.focus();
        }
        const body = { currentPassword: current.value, newPassword: next.value };
        if (await run(submit, () => api('/auth/password', { method: 'POST', body }), 'Password changed')) e.target.reset();
      },
    },
    h('h2', {}, 'Change password'),
    h('input', { type: 'email', value: user.email, autocomplete: 'username', hidden: true, readOnly: true }),
    field('Current password', current),
    field('New password', next, 'At least 10 characters.'),
    field('New password again', repeat),
    h('p', { className: 'muted' }, 'Everyone else signed in with the old password will be signed out.'),
    submit));
}
