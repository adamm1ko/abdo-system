const { 
    Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,
    MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,
    MessageButton, MessageAttachment, Permissions, TextInputComponent
} = require('discord.js');
const { client, db, dbTickets, settings } = require('../../index');
const Roles = require('../../config/Roles');
const { createEmbed } = require('../../function/function/Embed');
const checkCredits = require('../../function/function/checkCredits');

function getReturnButton() {
    return new MessageActionRow().addComponents(
        new MessageButton()
            .setCustomId('ReturnToMainMenu')
            .setLabel('الرجوع للقائمة الرئيسية')
            .setStyle('DANGER')
    );
}

client.on('interactionCreate', async interaction => {
    if (!interaction.isSelectMenu()) return;

    if (interaction.customId === 'select_Buy') {
        const selectedValue = interaction.values[0];

        if (selectedValue === 'Buy_Role') {
            const rolesData = Roles.Roles;
            const uniqueRoleIDs = new Set();
            const roleOptions = await Promise.all(rolesData.map(async role => {
                if (!role.roleID || role.roleID.trim() === "" || uniqueRoleIDs.has(role.roleID))
                    return null;
                uniqueRoleIDs.add(role.roleID);
                const guild = interaction.guild;
                const discordRole = await guild.roles.fetch(role.roleID).catch(() => null);
                let label = discordRole && discordRole.name ? discordRole.name : 'Unknown Role';
                if (label.length > 100) label = label.slice(0, 100);
                if (!label.trim()) label = 'Unknown Role';
                const value = role.roleID.toString();
                if (!value || value.length < 1 || value.length > 100) return null;
                return {
                    label: label,
                    value: value,
                    description: `سعرها : ${role.price ? role.price : 'غير محدد'}`
                };
            }));
            const filteredRoleOptions = roleOptions.filter(option => option !== null);

            const selectRow = new MessageActionRow().addComponents(
                new MessageSelectMenu()
                    .setCustomId('RolesBuy')
                    .setPlaceholder(`اختار الرتبة الي عاوز تشتريها من هنا ${interaction.user.displayName}`)
                    .addOptions(filteredRoleOptions)
            );
            
            const oldEmbed = interaction.message.embeds[0]
                ? new MessageEmbed(interaction.message.embeds[0])
                : new MessageEmbed();
            const updatedEmbed = oldEmbed.setDescription(`اختار الرتبة الي محتاج تشتريها 😊`);

            await interaction.update({ 
                embeds: [updatedEmbed],
                components: [selectRow, getReturnButton()]
            });
        }
    } else if (interaction.customId === 'RolesBuy') {

        const selectedRoleID = interaction.values[0];
        const selectedRole = Roles.Roles.find(role => role.roleID === selectedRoleID);

        if (selectedRole) {
            const tax = Math.floor(selectedRole.price * (20 / 19) + 1);

            const RoleInfo = await interaction.guild.roles.cache.get(selectedRole.roleID);
            const options = {
                title: `عملية شراء رتبة ${RoleInfo.name}`,
                image: null,
                color: settings.لون_الامبيد,
                description: `لأكمال عملية شراء الرتبة , يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
            };

            const embed = createEmbed({
                interaction: interaction,
                title: options.title,
                image: options.image,
                color: options.color,
                description: options.description
            });

            await interaction.update({ embeds: [embed], components: [getReturnButton()] });
            const options2 = {
                price: selectedRole.price,
                time: 60000,
                bank: settings.BankID,
                probot: settings.Probot,
            };

            try {
                const result = await checkCredits(interaction, options2.price, options2.time, options2.bank, options2.probot);
                console.log(result);
                if (result.success) {

                    const DataTicket = await dbTickets.get(`Tickets_Support`);
                    const ExitData = DataTicket?.find((t) => t.Ticket == interaction.channel.id);

                    if (ExitData) {
                        if (ExitData.Buys == null) {
                            ExitData.Buys = `تم شراء رتبة ${RoleInfo.name}`;
                        }
                        await dbTickets.set(`Tickets_Support`, DataTicket);
                    }

                    await interaction.member.roles.add(selectedRole.roleID);
                    const currentEmbed = interaction.message.embeds[0]
                        ? new MessageEmbed(interaction.message.embeds[0])
                        : new MessageEmbed();
                    const updatedEmbed = currentEmbed.setDescription(
                        `- عملية شراء رتبة ناجحة ✅\n- لقد اشتريت : ${RoleInfo.name}\n- بسعر : ${selectedRole.price}\n\n- تم اعطائك الرتبة , لازم تشيك ع القوانين قبل متعرض منتجاتك\n- شييك القوانين من هنا <#${settings.kawanin}>`
                    );
                    await interaction.editReply({
                        embeds: [updatedEmbed],
                        components: [getReturnButton()],
                    });

                    const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogRoles);
                    if (Log) {
                        const embedLog = createEmbed({
                            interaction: interaction,
                            title: `عملية شراء رتبة ناجحة`,
                            image: null,
                            color: settings.لون_الامبيد,
                            description: `
- تم عملية شراء رتبة بنجاح , التفاصيل : 
- الشخص : ${interaction.user}
- السعر : ${selectedRole.price}
- الوقت : <t:${Math.floor(Date.now() / 1000)}:R>
`
                        });
                        await Log.send({ embeds: [embedLog] });
                    }

                } else {

                    const currentEmbed = interaction.message.embeds[0]
                        ? new MessageEmbed(interaction.message.embeds[0])
                        : new MessageEmbed();
                    const failEmbed = currentEmbed.setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
                    await interaction.editReply({ embeds: [failEmbed], components: [getReturnButton()] });
                }
            } catch (error) {
                console.error(error);
                await interaction.editReply({
                    content: 'حدث خطأ أثناء عملية الشراء.',
                    components: [getReturnButton()]
                });
            }
        }
    }
});
