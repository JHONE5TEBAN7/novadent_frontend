function sameId(left, right) {
  return left != null && right != null && String(left) === String(right);
}

export function findDentistForUser(dentists, user) {
  const dentistId = user?.dentistId ?? user?.dentist_id ?? user?.dentist?.id ?? user?.odontologoId;
  const userId = user?.id ?? user?.userId ?? user?.user_id;
  const email = user?.email?.trim().toLowerCase();

  return dentists.find((dentist) => sameId(dentist.id, dentistId))
    ?? dentists.find((dentist) =>
      [dentist.userId, dentist.user_id, dentist.user?.id].some((id) => sameId(id, userId))
    )
    ?? dentists.find((dentist) =>
      email && dentist.email?.trim().toLowerCase() === email
    )
    ?? (dentistId != null ? { id: dentistId } : null);
}
