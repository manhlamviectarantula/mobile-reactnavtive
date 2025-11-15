export interface ShowDate {
  value: string; // yyyy-MM-dd (dùng query API)
  label: string; // dd/MM (hiển thị UI)
}

export const getShowDates = (days: number): ShowDate[] => {
  const result: ShowDate[] = [];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    result.push({
      value: `${year}-${month}-${day}`, // query API
      label: `${day}/${month}`,         // hiển thị
    });
  }

  return result;
};
