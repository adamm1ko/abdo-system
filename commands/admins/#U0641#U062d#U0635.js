const { Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient, MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed, MessageButton, MessageAttachment, Permissions, TextInputComponent } = require('discord.js');
const { client, db, dbpoint, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');
const moment = require('moment');

client.on('messageCreate', async message => {
  if (message.content.startsWith(settings.prefix + 'فحص')) {
    if (!message.member.roles.cache.has(settings.Admins.DiscordLeder)) return;

    const dataPointsStaff = await dbpoint.get(`Points_Staff`);
    const StaffRole = settings.Admins.DiscordStaff;
    const priceStaffTicket = settings.Fa7s.staff.ticket;
    const priceStaffWarn = settings.Fa7s.staff.warn;

    message.guild.members.fetch().then(async members => {
      const staffMembers = members.filter(member => member.roles.cache.has(StaffRole));

      staffMembers.sort((a, b) => {
        const dataA = dataPointsStaff.find(d => d.userid === a.id) || { point: 0, Warn: 0 };
        const dataB = dataPointsStaff.find(d => d.userid === b.id) || { point: 0, Warn: 0 };
        return (dataB.point + dataB.Warn) - (dataA.point + dataA.Warn);
      });

      const lines = staffMembers.map(member => {
        const uData = dataPointsStaff.find(d => d.userid === member.id) || { point: 0, Warn: 0 };
        const totalPts = uData.point + uData.Warn;
        const totalPrice = priceStaffTicket * uData.point + priceStaffWarn * uData.Warn;
        return `**${member.user}** :\n` +
               `- Tickets: **${uData.point}** | Warns: **${uData.Warn}** | All Points: **${totalPts}** | Credits: **${totalPrice}**\n` +
               `- #credit ${member.user.id} ${totalPrice}\n` +
               `ـــــــــــــــــ\n`;
      });

      const MAX_DESC = 4096;
      const pages = [];
      let currentDesc = '';

      for (const line of lines) {
        if ((currentDesc + line).length > MAX_DESC) {
          pages.push(currentDesc);
          currentDesc = '';
        }
        currentDesc += line;
      }
      if (currentDesc) pages.push(currentDesc);

      for (const desc of pages) {
        const embed = createEmbed({
          interaction: message,
          title: `فحص الادارة`,
          description: desc
        });
        await message.channel.send({ embeds: [embed] });
      }
    });
  }
});
