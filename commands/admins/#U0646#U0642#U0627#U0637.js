const { Client, MessageEmbed } = require('discord.js');
const { client, dbpoint, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  
  if (!message.content.startsWith(`${settings.prefix}نقاط`)) return;
  
  if (!message.member.roles.cache.has(settings.Admins.DiscordStaff)) return;
  
  const args = message.content.split(/\s+/);
  const targetMember = args[1]
    ? (message.mentions.members.first() || message.guild.members.cache.get(args[1]))
    : message.member;
  
  if (!targetMember) {
    return message.reply('منشن شخص أو اكتب الإيدي 😶');
  }
  
  const DataPoints = await dbpoint.get(`Points_Staff`);
  const Exit = DataPoints?.find((t) => t.userid === targetMember.id) || { point: 0, Warn: 0 };
  
  const AllPoints = (Exit.Warn || 0) + (Exit.point || 0);
  
  let embed = createEmbed({
    interaction: message, 
    title: `عرض نقاط`,
    fields: [
      {
        name: `الاداري`,
        value: `${targetMember}`,
        inline: false,
      },
      {
        name: `التكتات`,
        value: `${Exit.point || 0}`,
        inline: true,
      },
      {
        name: `التحذيرات`,
        value: `${Exit.Warn || 0}`,
        inline: true,
      },
      {
        name: `المجموع`,
        value: `${AllPoints || 0}`,
        inline: true,
      },
    ],
  });
  
  if (!args[1]) {
    embed.setColor("BLUE");
    embed.setThumbnail(message.author.displayAvatarURL({ dynamic: true }));
    embed.setTimestamp(); 
  }
  
  await message.reply({ embeds: [embed] });
});
