import axios from "axios";

export const fetchProducts = async ({
  page,
  fields,
  limit,
  offset,
}: {
  page?: number;
  fields: readonly string[];
  limit?: number;
  offset?: number;
}) => {
  let url = `https://api.artic.edu/api/v1/artworks?fields=id,${fields.join(
    ","
  )}&sort=-date_start`;

  if (page !== undefined) {
    url += `&page=${page}`;
  }
  if (limit !== undefined) {
    url += `&limit=${limit}`;
  }
  if (offset !== undefined) {
    url += `&offset=${offset}`;
  }

  const res = await axios.get(url);

  return res.data;
};
