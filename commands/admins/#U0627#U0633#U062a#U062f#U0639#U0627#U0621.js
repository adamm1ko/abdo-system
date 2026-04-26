const { client, settings } = require('../../index');
const { MessageEmbed } = require('discord.js');

client.on('messageCreate', async message => {
  if (!message.content.startsWith(`${settings.prefix}come`)) return;
  if (!message.member.roles.cache.has(settings.Admins.DiscordStaff)) return;

  const args = message.content.split(/\s+/);
  const mentionOrID = args[1];
  const targetMember = message.mentions.members.first() || message.guild.members.cache.get(mentionOrID);

  if (!targetMember) {
    return message.reply('منشن شخص أو حط الإيدي 😶');
  }

  const reason = args.slice(2).join(' ');

  const embed = new MessageEmbed()
    .setColor('#0099ff')
    .setTitle('استدعاء عضو')
    .setDescription(`تم إرسال استدعاء لـ ${targetMember}`)
    .setTimestamp()
    .setFooter({
      text: `تم الاستدعاء بواسطة ${message.author.tag}`,
      iconURL: message.author.displayAvatarURL({ dynamic: true })
    });

  const msg = await message.reply({ embeds: [embed] });

  let reasonText = '';
  if (reason) {
    reasonText = `\nالسبب: ${reason}`;
  }

  const summonMessage = `**يرجى التوجه إلى <#${message.channelId}> في أقرب وقت!\nالمُستدعي: <@!${message.author.id}>.${reasonText}\nرسالة الاستدعاء: https://discord.com/channels/${message.guildId}/${message.channelId}/${msg.id}**`;

  await targetMember.send(summonMessage);
});
