export function toEasternArabic(num: number): string {
  const westernArabic = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const easternArabic = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  
  return num.toString().split('').map(char => {
    const index = westernArabic.indexOf(char);
    return index !== -1 ? easternArabic[index] : char;
  }).join('');
}
