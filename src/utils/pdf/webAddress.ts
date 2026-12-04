export const formatWebAddressForPdf = (address: string | undefined | null) => {
  if (!address) return '';

  return address.trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '');
};
