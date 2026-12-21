import { defineObject, FieldType } from 'twenty-sdk/define';

export const DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER = 'f6656064-bfa8-4deb-a1e1-0f178a79f30e';

export const DEAL_FOLLOWER_NAME_FIELD_ID = 'c758d696-6ba5-419d-9279-a9440a05163e';

export default defineObject({
  universalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  nameSingular: 'dealFollower',
  namePlural: 'dealFollowers',
  labelSingular: 'Follower',
  labelPlural: 'Followers',
  description: 'A team member who follows a deal and gets its changes by email',
  icon: 'IconEye',
  labelIdentifierFieldMetadataUniversalIdentifier: DEAL_FOLLOWER_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: DEAL_FOLLOWER_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
