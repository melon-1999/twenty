import { defineLogicFunction } from 'twenty-sdk/define';
import { fillRotationMemberNames } from '../utils/fill-rotation-member-names';

export default defineLogicFunction({
  universalIdentifier: '48a11c28-e23b-45b3-a090-7a6922a7f184',
  name: 'on-rotation-member-updated-name',
  description: 'Names a rotation entry after its team member.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'rotationMember.updated',
    batchMode: true,
  },
  handler: fillRotationMemberNames,
});
