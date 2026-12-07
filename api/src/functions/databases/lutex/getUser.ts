import { UsersSchemaInterface } from "@interfaces/database/lutex/user";
import UsersSchema from "@schemas/lutex/users.schema";

export async function getDbUser({
  id,
}: {
  id: string;
}): Promise<UsersSchemaInterface> {
  let dbUser = (await UsersSchema.findOne({
    user: id,
  })) as UsersSchemaInterface;
  if (!dbUser) dbUser = await UsersSchema.create({ user: id });
  return dbUser;
}
