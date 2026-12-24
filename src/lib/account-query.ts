import { queryOptions } from "@tanstack/react-query";
import { getAccountData } from "@/lib/account.functions";

export const accountQuery = () => queryOptions({
  queryKey: ["customer-account"],
  queryFn: () => getAccountData(),
  staleTime: 0,
});
