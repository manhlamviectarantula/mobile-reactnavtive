export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return "";
  try {
    const [year, month, day] = dateString.split("-");
    if (!year || !month || !day) return dateString;
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
};