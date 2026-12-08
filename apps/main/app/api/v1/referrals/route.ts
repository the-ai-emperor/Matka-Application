import * as referralsService from "@repo/referrals/server";
import { authedRoute, optionsResponse } from "@/lib/http/route.server";

export const dynamic = "force-dynamic";

export const OPTIONS = () => optionsResponse();

export const GET = authedRoute({}, ({ user }) =>
  referralsService.getUserReferralsPageData(user.id),
);

