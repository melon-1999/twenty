import { defineLogicFunction } from 'twenty-sdk/define';
import { fillRotationMemberNames } from '../utils/fill-rotation-member-names';

export default defineLogicFunction({
  universalIdentifier: '5d52c616-0982-4c9c-a339-c8e6859d88d4',
  name: 'on-rotation-member-created-name',
  description: 'Names a rotation entry after its team member.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'rotationMember.created',
    batchMode: true,
  },
  handler: fillRotationMemberNames,
});
